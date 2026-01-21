"""Game validation and scoring utilities"""
from typing import List, Tuple, Dict, Optional
from django.utils import timezone
from .models import GameSession, Clue, GridEntry
import random
import string


def validate_word(user_answer: str, correct_answer: str) -> bool:
    """Validate if user's answer matches the correct answer (case-insensitive)"""
    return user_answer.strip().upper() == correct_answer.strip().upper()


def check_interlocking_letters(grid_entries: List[GridEntry]) -> bool:
    """
    Validate that interlocking letters in across and down clues match.
    Returns True if all intersections are valid.
    """
    # Group entries by position
    position_map: Dict[Tuple[int, int], List[GridEntry]] = {}
    
    for entry in grid_entries:
        clue = entry.clue
        start_row, start_col = clue.start_row, clue.start_col
        
        if clue.direction == 'across':
            for i, char in enumerate(entry.user_answer.upper()):
                pos = (start_row, start_col + i)
                if pos not in position_map:
                    position_map[pos] = []
                position_map[pos].append(char)
        else:  # down
            for i, char in enumerate(entry.user_answer.upper()):
                pos = (start_row + i, start_col)
                if pos not in position_map:
                    position_map[pos] = []
                position_map[pos].append(char)
    
    # Check if all characters at each position match
    for pos, chars in position_map.items():
        if len(set(chars)) > 1:
            return False
    
    return True


def calculate_score(game_session: GameSession) -> float:
    """Calculate score based on correct answers and time remaining"""
    correct_entries = game_session.entries.filter(is_correct=True)
    correct_count = correct_entries.count()
    
    # Base score: 1 point per correct word
    base_score = correct_count
    
    # Time bonus: 0.1 points per second remaining (only if grid is completed)
    time_bonus = 0
    if is_grid_completed(game_session):
        elapsed = timezone.now() - game_session.start_time
        elapsed_seconds = elapsed.total_seconds()
        time_remaining = max(0, game_session.time_limit_seconds - elapsed_seconds)
        time_bonus = time_remaining * 0.1
    
    total_score = base_score + time_bonus
    return round(total_score, 2)


def is_grid_completed(game_session: GameSession) -> bool:
    """Check if all words in the grid are completed"""
    total_clues = game_session.grid.clues.count()
    correct_entries = game_session.entries.filter(is_correct=True).count()
    return correct_entries == total_clues


def complete_game_session(game_session: GameSession) -> Dict:
    """Mark game session as completed and calculate final score"""
    if game_session.status != 'active':
        return {'error': 'Game session is not active'}
    
    game_session.end_time = timezone.now()
    game_session.score = calculate_score(game_session)
    game_session.completed_words = game_session.entries.filter(is_correct=True).count()
    game_session.total_words = game_session.grid.clues.count()
    game_session.status = 'completed'
    game_session.save()
    
    # Update player score
    from .models import PlayerScore
    player_score, _ = PlayerScore.objects.get_or_create(user=game_session.user)
    player_score.total_points += game_session.score
    player_score.total_games_played += 1
    
    if is_grid_completed(game_session):
        player_score.total_games_won += 1
    
    player_score.average_score = player_score.total_points / max(1, player_score.total_games_played)
    player_score.last_played = timezone.now()
    player_score.save()
    
    return {
        'game_session': game_session,
        'player_score': player_score,
        'completed': is_grid_completed(game_session)
    }


def generate_share_code() -> str:
    """Generate a unique share code for game results"""
    return ''.join(random.choices(string.ascii_uppercase + string.digits, k=8))


def get_grid_pattern(game_session: GameSession) -> str:
    """Generate a visual pattern of the completed grid for sharing"""
    grid = game_session.grid
    size = grid.grid_size
    
    # Create empty grid pattern
    pattern = [['.' for _ in range(size)] for _ in range(size)]
    
    # Mark completed clue positions
    for entry in game_session.entries.filter(is_correct=True):
        clue = entry.clue
        if clue.direction == 'across':
            for i in range(clue.answer_length):
                pattern[clue.start_row][clue.start_col + i] = '■'
        else:  # down
            for i in range(clue.answer_length):
                pattern[clue.start_row + i][clue.start_col] = '■'
    
    # Convert to string
    return '\n'.join([''.join(row) for row in pattern])


def check_time_expired(game_session: GameSession) -> bool:
    """Check if game session time has expired"""
    if game_session.status != 'active':
        return False
    
    elapsed = timezone.now() - game_session.start_time
    elapsed_seconds = elapsed.total_seconds()
    
    if elapsed_seconds > game_session.time_limit_seconds:
        game_session.status = 'timeout'
        game_session.end_time = timezone.now()
        game_session.save()
        return True
    
    return False
