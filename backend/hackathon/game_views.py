"""Crossword Game API Views"""
from rest_framework import viewsets, status, serializers
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.shortcuts import get_object_or_404
from django.utils import timezone
from django.db.models import Q, Count
from django.db import transaction

from .models import (
    CrosswordGrid, GameSession, GridEntry, PlayerScore, GameShare, Clue, AppUser
)
from .serializers import (
    CrosswordGridSerializer, GameSessionSerializer, GridEntrySerializer,
    PlayerScoreSerializer, GameShareSerializer, GameSessionCreateSerializer,
    GameSessionDetailSerializer
)
from .game_utils import (
    validate_word, check_interlocking_letters, calculate_score,
    is_grid_completed, complete_game_session, generate_share_code,
    get_grid_pattern, check_time_expired
)


class CrosswordGridViewSet(viewsets.ReadOnlyModelViewSet):
    """API endpoints for crossword grids"""
    queryset = CrosswordGrid.objects.prefetch_related('clues')
    serializer_class = CrosswordGridSerializer
    permission_classes = []

    @action(detail=True, methods=['get'])
    def clues(self, request, pk=None):
        """Get all clues for a specific grid"""
        grid = self.get_object()
        clues = grid.clues.all()
        serializer = self.get_serializer(grid)
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def by_difficulty(self, request):
        """Get grids filtered by difficulty"""
        difficulty = request.query_params.get('difficulty')
        if difficulty:
            grids = self.queryset.filter(difficulty=difficulty)
        else:
            grids = self.queryset.all()
        serializer = self.get_serializer(grids, many=True)
        return Response(serializer.data)


class GameSessionViewSet(viewsets.ModelViewSet):
    """API endpoints for game sessions"""
    serializer_class = GameSessionSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return GameSession.objects.filter(user=self.request.user).select_related('grid').prefetch_related('entries')

    def create(self, request, *args, **kwargs):
        """Start a new game session"""
        serializer = GameSessionCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        grid = get_object_or_404(CrosswordGrid, pk=serializer.validated_data['grid'].pk)
        time_limit = serializer.validated_data.get('time_limit_seconds', 600)

        with transaction.atomic():
            game_session = GameSession.objects.create(
                grid=grid,
                user=request.user,
                time_limit_seconds=time_limit,
                total_words=grid.clues.count()
            )

            # Create grid entries for all clues
            for clue in grid.clues.all():
                GridEntry.objects.create(
                    game_session=game_session,
                    clue=clue
                )

        response_serializer = GameSessionSerializer(game_session)
        return Response(response_serializer.data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['patch'])
    def submit_answer(self, request, pk=None):
        """Submit an answer for a clue"""
        game_session = self.get_object()

        # Check if game is still active
        if game_session.status != 'active':
            return Response(
                {'error': 'Game session is not active'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Check time limit
        if check_time_expired(game_session):
            return Response(
                {'error': 'Time limit exceeded'},
                status=status.HTTP_400_BAD_REQUEST
            )

        clue_id = request.data.get('clue_id')
        user_answer = request.data.get('answer', '').strip()
        is_pencil = request.data.get('is_pencil', False)

        if not clue_id or not user_answer:
            return Response(
                {'error': 'clue_id and answer are required'},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            clue = Clue.objects.get(pk=clue_id, grid=game_session.grid)
        except Clue.DoesNotExist:
            return Response(
                {'error': 'Clue not found'},
                status=status.HTTP_404_NOT_FOUND
            )

        with transaction.atomic():
            entry, created = GridEntry.objects.get_or_create(
                game_session=game_session,
                clue=clue,
                defaults={'user_answer': user_answer, 'is_pencil': is_pencil}
            )

            if not created:
                entry.user_answer = user_answer
                entry.is_pencil = is_pencil

            # Validate answer
            is_correct = validate_word(user_answer, clue.answer)
            entry.is_correct = is_correct

            if not is_pencil:
                entry.submitted_at = timezone.now()

            entry.save()

        serializer = GridEntrySerializer(entry)
        return Response(serializer.data)

    @action(detail=True, methods=['patch'])
    def check_grid(self, request, pk=None):
        """Check if current grid state is valid (interlocking letters)"""
        game_session = self.get_object()

        if game_session.status != 'active':
            return Response(
                {'error': 'Game session is not active'},
                status=status.HTTP_400_BAD_REQUEST
            )

        entries = game_session.entries.select_related('clue')
        filled_entries = entries.filter(user_answer__gt='')

        # Check interlocking
        valid = check_interlocking_letters(list(filled_entries))

        return Response({
            'valid': valid,
            'filled_count': filled_entries.count(),
            'total_count': entries.count(),
            'completed': is_grid_completed(game_session)
        })

    @action(detail=True, methods=['post'])
    def complete(self, request, pk=None):
        """Complete the game session"""
        game_session = self.get_object()

        result = complete_game_session(game_session)

        if 'error' in result:
            return Response(result, status=status.HTTP_400_BAD_REQUEST)

        serializer = GameSessionDetailSerializer(result['game_session'])
        return Response({
            'game_session': serializer.data,
            'completed': result['completed'],
            'final_score': game_session.score
        })

    @action(detail=True, methods=['post'])
    def abandon(self, request, pk=None):
        """Abandon the game session"""
        game_session = self.get_object()

        if game_session.status != 'active':
            return Response(
                {'error': 'Game session is not active'},
                status=status.HTTP_400_BAD_REQUEST
            )

        game_session.status = 'abandoned'
        game_session.end_time = timezone.now()
        game_session.save()

        serializer = self.get_serializer(game_session)
        return Response(serializer.data)

    @action(detail=True, methods=['get'])
    def progress(self, request, pk=None):
        """Get current progress in the game"""
        game_session = self.get_object()

        if check_time_expired(game_session):
            return Response(
                {'error': 'Time limit exceeded'},
                status=status.HTTP_400_BAD_REQUEST
            )

        entries = game_session.entries.all()
        correct_count = entries.filter(is_correct=True).count()
        filled_count = entries.filter(user_answer__gt='').count()

        elapsed = timezone.now() - game_session.start_time
        elapsed_seconds = int(elapsed.total_seconds())
        time_remaining = max(0, game_session.time_limit_seconds - elapsed_seconds)

        return Response({
            'status': game_session.status,
            'correct_answers': correct_count,
            'filled_answers': filled_count,
            'total_words': game_session.total_words,
            'elapsed_seconds': elapsed_seconds,
            'time_remaining_seconds': time_remaining,
            'is_completed': is_grid_completed(game_session)
        })


class PlayerScoreViewSet(viewsets.ReadOnlyModelViewSet):
    """API endpoints for player scores and leaderboard"""
    queryset = PlayerScore.objects.all().select_related('user').order_by('-total_points')
    serializer_class = PlayerScoreSerializer
    permission_classes = []

    @action(detail=False, methods=['get'])
    def leaderboard(self, request):
        """Get leaderboard"""
        limit = int(request.query_params.get('limit', 10))
        scores = self.queryset[:limit]
        serializer = self.get_serializer(scores, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def my_score(self, request):
        """Get current user's score"""
        if not request.user.is_authenticated:
            return Response(
                {'error': 'Authentication required'},
                status=status.HTTP_401_UNAUTHORIZED
            )

        player_score = get_object_or_404(PlayerScore, user=request.user)
        serializer = self.get_serializer(player_score)
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def user_rank(self, request):
        """Get current user's rank"""
        if not request.user.is_authenticated:
            return Response(
                {'error': 'Authentication required'},
                status=status.HTTP_401_UNAUTHORIZED
            )

        player_score = get_object_or_404(PlayerScore, user=request.user)
        rank = PlayerScore.objects.filter(total_points__gt=player_score.total_points).count() + 1

        return Response({
            'rank': rank,
            'total_points': player_score.total_points,
            'total_players': PlayerScore.objects.count()
        })


class GameShareViewSet(viewsets.ModelViewSet):
    """API endpoints for sharing game results"""
    serializer_class = GameShareSerializer
    permission_classes = [IsAuthenticated]

    def get_permissions(self):
        if self.action == 'view_share':
            return []
        return [IsAuthenticated()]

    def get_queryset(self):
        return GameShare.objects.filter(game_session__user=self.request.user)

    @action(detail=False, methods=['post'])
    def create_share(self, request):
        """Create a share link for a game"""
        game_session_id = request.data.get('game_session_id')

        if not game_session_id:
            return Response(
                {'error': 'game_session_id is required'},
                status=status.HTTP_400_BAD_REQUEST
            )

        game_session = get_object_or_404(GameSession, pk=game_session_id, user=request.user)

        # Check if already shared
        share = GameShare.objects.filter(game_session=game_session).first()
        if share:
            serializer = self.get_serializer(share)
            return Response(serializer.data)

        # Create new share
        share_code = generate_share_code()
        share = GameShare.objects.create(
            game_session=game_session,
            share_code=share_code
        )

        serializer = self.get_serializer(share)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    @action(detail=False, methods=['get'])
    def view_share(self, request):
        """View a shared game result"""
        share_code = request.query_params.get('code')

        if not share_code:
            return Response(
                {'error': 'share code is required'},
                status=status.HTTP_400_BAD_REQUEST
            )

        share = get_object_or_404(GameShare, share_code=share_code)

        # Increment view count
        share.views_count += 1
        share.save()

        game_session = share.game_session
        grid_pattern = get_grid_pattern(game_session)

        return Response({
            'share_code': share_code,
            'user': game_session.user.username,
            'grid': game_session.grid.title,
            'score': game_session.score,
            'completed_words': game_session.completed_words,
            'total_words': game_session.total_words,
            'grid_pattern': grid_pattern,
            'completed': is_grid_completed(game_session),
            'views_count': share.views_count
        })
