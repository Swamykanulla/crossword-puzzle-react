from django.db import models
from django.utils import timezone


class AppUser(models.Model):
    team_no = models.PositiveIntegerField(unique=True, null=True, blank=True)
    username = models.CharField(max_length=150, unique=True)
    email = models.EmailField(max_length=254, unique=True, null=True, blank=True)
    phone = models.CharField(max_length=32, unique=True, null=True, blank=True)

    password_salt_b64 = models.CharField(max_length=64)
    password_hash_b64 = models.CharField(max_length=128)
    password_iterations = models.PositiveIntegerField()

    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(default=timezone.now)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self) -> str:
        return self.username


class AppUserMember(models.Model):
    user = models.ForeignKey(AppUser, on_delete=models.CASCADE, related_name='members')
    member_id = models.CharField(max_length=64, unique=True, null=True, blank=True)
    name = models.CharField(max_length=255)
    email = models.EmailField(max_length=254, null=True, blank=True)
    phone = models.CharField(max_length=32)
    created_at = models.DateTimeField(default=timezone.now)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=['user', 'phone'], name='uniq_member_phone_per_team'),
        ]
        indexes = [
            models.Index(fields=['user', 'phone']),
        ]

    def __str__(self) -> str:
        return f'{self.user.username}:{self.phone}'


class AuthSession(models.Model):
    user = models.ForeignKey(AppUser, on_delete=models.CASCADE, related_name='sessions')
    member = models.ForeignKey(AppUserMember, on_delete=models.CASCADE, related_name='sessions', null=True, blank=True)
    token_hash = models.CharField(max_length=64, unique=True)

    created_at = models.DateTimeField(default=timezone.now)
    expires_at = models.DateTimeField()
    revoked_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        indexes = [
            models.Index(fields=['user', 'expires_at']),
            models.Index(fields=['member', 'expires_at']),
        ]

    def is_valid(self) -> bool:
        if self.revoked_at is not None:
            return False
        return self.expires_at > timezone.now()


class OtpChallenge(models.Model):
    identifier = models.CharField(max_length=255)
    member = models.ForeignKey(AppUserMember, on_delete=models.CASCADE, related_name='otp_challenges', null=True, blank=True)

    created_at = models.DateTimeField(default=timezone.now)
    expires_at = models.DateTimeField()
    consumed_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        indexes = [
            models.Index(fields=['identifier', 'expires_at']),
            models.Index(fields=['member', 'expires_at']),
            models.Index(fields=['expires_at']),
        ]

    def is_valid(self) -> bool:
        if self.consumed_at is not None:
            return False
        return self.expires_at > timezone.now()

# Crossword Game Models
class CrosswordGrid(models.Model):
    """Represents a crossword puzzle grid with clues and solutions"""
    title = models.CharField(max_length=255)
    difficulty = models.CharField(
        max_length=20,
        choices=[('easy', 'Easy'), ('medium', 'Medium'), ('hard', 'Hard')],
        default='medium'
    )
    grid_size = models.PositiveIntegerField(default=9)  # 9x9 grid
    description = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(default=timezone.now)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self) -> str:
        return f'{self.title} ({self.difficulty})'

    class Meta:
        ordering = ['-created_at']


class Clue(models.Model):
    """Represents a clue for a crossword puzzle"""
    DIRECTION_CHOICES = [('across', 'Across'), ('down', 'Down')]
    
    grid = models.ForeignKey(CrosswordGrid, on_delete=models.CASCADE, related_name='clues')
    number = models.PositiveIntegerField()
    direction = models.CharField(max_length=10, choices=DIRECTION_CHOICES)
    text = models.TextField()
    answer = models.CharField(max_length=255)
    answer_length = models.PositiveIntegerField()
    start_row = models.PositiveIntegerField()
    start_col = models.PositiveIntegerField()

    class Meta:
        unique_together = ['grid', 'number', 'direction']
        ordering = ['number', 'direction']

    def __str__(self) -> str:
        return f'{self.grid.title} - {self.number} {self.direction}'


class GameSession(models.Model):
    """Represents a game session for a player"""
    STATUS_CHOICES = [
        ('active', 'Active'),
        ('completed', 'Completed'),
        ('abandoned', 'Abandoned'),
        ('timeout', 'Timeout')
    ]
    
    grid = models.ForeignKey(CrosswordGrid, on_delete=models.CASCADE, related_name='game_sessions')
    user = models.ForeignKey(AppUser, on_delete=models.CASCADE, related_name='game_sessions')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='active')
    
    start_time = models.DateTimeField(default=timezone.now)
    end_time = models.DateTimeField(null=True, blank=True)
    time_limit_seconds = models.PositiveIntegerField(default=600)  # 10 minutes
    
    score = models.FloatField(default=0)
    completed_words = models.PositiveIntegerField(default=0)
    total_words = models.PositiveIntegerField()
    
    created_at = models.DateTimeField(default=timezone.now)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self) -> str:
        return f'{self.user.username} - {self.grid.title} ({self.status})'

    class Meta:
        ordering = ['-created_at']


class GridEntry(models.Model):
    """Represents a player's entry in a game session"""
    game_session = models.ForeignKey(GameSession, on_delete=models.CASCADE, related_name='entries')
    clue = models.ForeignKey(Clue, on_delete=models.CASCADE, related_name='entries')
    user_answer = models.CharField(max_length=255, blank=True)
    is_correct = models.BooleanField(default=False)
    is_pencil = models.BooleanField(default=False)  # Pencil mode entries
    submitted_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(default=timezone.now)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ['game_session', 'clue']

    def __str__(self) -> str:
        return f'{self.game_session.user.username} - {self.clue} : {self.user_answer}'


class PlayerScore(models.Model):
    """Represents player scores and leaderboard"""
    user = models.OneToOneField(AppUser, on_delete=models.CASCADE, related_name='player_score')
    total_points = models.FloatField(default=0)
    total_games_played = models.PositiveIntegerField(default=0)
    total_games_won = models.PositiveIntegerField(default=0)
    average_score = models.FloatField(default=0)
    last_played = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(default=timezone.now)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self) -> str:
        return f'{self.user.username} - {self.total_points} points'

    class Meta:
        ordering = ['-total_points', '-total_games_won']


class GameShare(models.Model):
    """Represents a shared game result"""
    game_session = models.OneToOneField(GameSession, on_delete=models.CASCADE, related_name='share')
    share_code = models.CharField(max_length=32, unique=True)
    share_image = models.ImageField(upload_to='shares/', blank=True, null=True)
    shared_at = models.DateTimeField(default=timezone.now)
    views_count = models.PositiveIntegerField(default=0)

    def __str__(self) -> str:
        return f'Share - {self.game_session.user.username}'

    class Meta:
        ordering = ['-shared_at']