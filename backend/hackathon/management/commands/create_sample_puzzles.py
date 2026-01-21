"""Management command to create sample crossword puzzles"""
from django.core.management.base import BaseCommand
from hackathon.models import CrosswordGrid, Clue


class Command(BaseCommand):
    help = 'Create sample crossword puzzles for testing'

    def handle(self, *args, **options):
        # Create a simple 9x9 crossword grid
        grid, created = CrosswordGrid.objects.get_or_create(
            title='Sample Crossword Puzzle #1',
            defaults={
                'difficulty': 'easy',
                'grid_size': 9,
                'description': 'A sample 9x9 crossword puzzle for testing'
            }
        )

        if created:
            self.stdout.write(
                self.style.SUCCESS(f'Created grid: {grid.title}')
            )

            # Create sample clues - Across
            across_clues = [
                {'number': 1, 'text': 'First color of rainbow', 'answer': 'RED', 'length': 3, 'start_row': 0, 'start_col': 0},
                {'number': 4, 'text': 'Large feline', 'answer': 'TIGER', 'length': 5, 'start_row': 2, 'start_col': 0},
                {'number': 6, 'text': 'Opposite of cold', 'answer': 'HOT', 'length': 3, 'start_row': 4, 'start_col': 0},
                {'number': 7, 'text': 'Not out', 'answer': 'IN', 'length': 2, 'start_row': 6, 'start_col': 0},
                {'number': 8, 'text': 'Metal container', 'answer': 'CAN', 'length': 3, 'start_row': 8, 'start_col': 0},
            ]

            # Create sample clues - Down
            down_clues = [
                {'number': 1, 'text': 'Opposite of down', 'answer': 'UP', 'length': 2, 'start_row': 0, 'start_col': 0},
                {'number': 2, 'text': 'Feline pet', 'answer': 'CAT', 'length': 3, 'start_row': 0, 'start_col': 2},
                {'number': 3, 'text': 'Large body of water', 'answer': 'SEA', 'length': 3, 'start_row': 0, 'start_col': 4},
                {'number': 5, 'text': 'Green fruit', 'answer': 'APPLE', 'length': 5, 'start_row': 0, 'start_col': 6},
                {'number': 9, 'text': 'Dog sound', 'answer': 'BARK', 'length': 4, 'start_row': 4, 'start_col': 2},
            ]

            # Create across clues
            for clue_data in across_clues:
                Clue.objects.get_or_create(
                    grid=grid,
                    number=clue_data['number'],
                    direction='across',
                    defaults={
                        'text': clue_data['text'],
                        'answer': clue_data['answer'],
                        'answer_length': clue_data['length'],
                        'start_row': clue_data['start_row'],
                        'start_col': clue_data['start_col'],
                    }
                )
                self.stdout.write(
                    self.style.SUCCESS(f"Created across clue {clue_data['number']}: {clue_data['text']}")
                )

            # Create down clues
            for clue_data in down_clues:
                Clue.objects.get_or_create(
                    grid=grid,
                    number=clue_data['number'],
                    direction='down',
                    defaults={
                        'text': clue_data['text'],
                        'answer': clue_data['answer'],
                        'answer_length': clue_data['length'],
                        'start_row': clue_data['start_row'],
                        'start_col': clue_data['start_col'],
                    }
                )
                self.stdout.write(
                    self.style.SUCCESS(f"Created down clue {clue_data['number']}: {clue_data['text']}")
                )
        else:
            self.stdout.write(
                self.style.WARNING(f'Grid already exists: {grid.title}')
            )

        self.stdout.write(
            self.style.SUCCESS('Successfully created sample puzzles!')
        )
