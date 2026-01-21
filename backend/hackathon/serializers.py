from rest_framework import serializers
from .models import (
    AppUser, CrosswordGrid, Clue, GameSession, GridEntry,
    PlayerScore, GameShare, AppUserMember
)


class AppUserSerializer(serializers.ModelSerializer):
    class Meta:
        model = AppUser
        fields = ['id', 'team_no', 'username', 'email', 'phone', 'is_active', 'created_at']
        read_only_fields = ['id', 'created_at']


class AppUserMemberSerializer(serializers.ModelSerializer):
    class Meta:
        model = AppUserMember
        fields = ['id', 'member_id', 'name', 'email', 'phone', 'created_at']
        read_only_fields = ['id', 'created_at']


class ClueSerializer(serializers.ModelSerializer):
    class Meta:
        model = Clue
        fields = ['id', 'number', 'direction', 'text', 'answer_length', 'start_row', 'start_col']
        read_only_fields = ['id']


class ClueDetailSerializer(serializers.ModelSerializer):
    """Detailed clue serializer that includes answer (for validation)"""
    class Meta:
        model = Clue
        fields = ['id', 'number', 'direction', 'text', 'answer', 'answer_length', 'start_row', 'start_col']
        read_only_fields = ['id']


class CrosswordGridSerializer(serializers.ModelSerializer):
    clues = ClueSerializer(many=True, read_only=True)
    total_clues = serializers.SerializerMethodField()

    class Meta:
        model = CrosswordGrid
        fields = ['id', 'title', 'difficulty', 'grid_size', 'description', 'clues', 'total_clues', 'created_at']
        read_only_fields = ['id', 'created_at']

    def get_total_clues(self, obj):
        return obj.clues.count()


class GridEntrySerializer(serializers.ModelSerializer):
    clue_detail = ClueSerializer(source='clue', read_only=True)

    class Meta:
        model = GridEntry
        fields = ['id', 'clue', 'clue_detail', 'user_answer', 'is_correct', 'is_pencil', 'submitted_at']
        read_only_fields = ['id', 'is_correct', 'submitted_at']


class GameSessionSerializer(serializers.ModelSerializer):
    grid_detail = CrosswordGridSerializer(source='grid', read_only=True)
    entries = GridEntrySerializer(many=True, read_only=True)
    elapsed_seconds = serializers.SerializerMethodField()
    time_remaining_seconds = serializers.SerializerMethodField()

    class Meta:
        model = GameSession
        fields = [
            'id', 'grid', 'grid_detail', 'user', 'status', 'start_time', 'end_time',
            'time_limit_seconds', 'score', 'completed_words', 'total_words',
            'entries', 'elapsed_seconds', 'time_remaining_seconds', 'created_at'
        ]
        read_only_fields = ['id', 'start_time', 'score', 'completed_words', 'created_at']

    def get_elapsed_seconds(self, obj):
        from django.utils import timezone
        if obj.end_time:
            elapsed = obj.end_time - obj.start_time
        else:
            elapsed = timezone.now() - obj.start_time
        return int(elapsed.total_seconds())

    def get_time_remaining_seconds(self, obj):
        elapsed = self.get_elapsed_seconds(obj)
        remaining = max(0, obj.time_limit_seconds - elapsed)
        return remaining


class GameSessionCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = GameSession
        fields = ['grid', 'time_limit_seconds']


class GameSessionDetailSerializer(serializers.ModelSerializer):
    grid_detail = CrosswordGridSerializer(source='grid', read_only=True)
    entries = GridEntrySerializer(many=True, read_only=True)

    class Meta:
        model = GameSession
        fields = [
            'id', 'grid', 'grid_detail', 'user', 'status', 'start_time', 'end_time',
            'time_limit_seconds', 'score', 'completed_words', 'total_words', 'entries', 'created_at'
        ]
        read_only_fields = ['id', 'start_time', 'score', 'completed_words', 'created_at']


class PlayerScoreSerializer(serializers.ModelSerializer):
    user = AppUserSerializer(read_only=True)

    class Meta:
        model = PlayerScore
        fields = [
            'id', 'user', 'total_points', 'total_games_played', 'total_games_won',
            'average_score', 'last_played', 'created_at'
        ]
        read_only_fields = ['id', 'created_at']


class GameShareSerializer(serializers.ModelSerializer):
    game_session = GameSessionSerializer(read_only=True)

    class Meta:
        model = GameShare
        fields = ['id', 'game_session', 'share_code', 'share_image', 'shared_at', 'views_count']
        read_only_fields = ['id', 'share_code', 'shared_at', 'views_count']
