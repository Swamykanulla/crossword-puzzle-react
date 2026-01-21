# Crossword Puzzle Game - Implementation Guide

## Project Overview
A fully-featured 9x9 crossword puzzle game built with React (Frontend) and Django REST API (Backend), featuring real-time validation, scoring, leaderboards, and player analytics.

## Technology Stack

### Backend
- **Framework**: Django 5.2.3
- **API**: Django REST Framework 3.16.0
- **Database**: MySQL via PyMySQL
- **Authentication**: Token-based Auth
- **CORS**: django-cors-headers

### Frontend
- **Framework**: React 18
- **Build Tool**: Vite
- **Routing**: React Router
- **Styling**: CSS3 with modern gradients and animations

## Database Models

### Core Models
1. **CrosswordGrid** - Represents a complete 9x9 crossword puzzle
   - Title, difficulty level, grid size
   - Description and metadata

2. **Clue** - Individual clue (Across or Down)
   - Question text, answer, answer length
   - Position in grid (start_row, start_col)
   - Direction (across/down)

3. **GameSession** - Player's game instance
   - Link to grid and user
   - Game status (active, completed, abandoned, timeout)
   - Score, completed words count
   - Time tracking

4. **GridEntry** - Player's answer to a specific clue
   - User's answer text
   - Correctness flag
   - Pencil mode flag (tentative answers)

5. **PlayerScore** - Leaderboard tracking
   - Total points, games played/won
   - Average score, last played time

6. **GameShare** - Share game results
   - Share code, view count
   - Share image storage

## REST API Endpoints

### Game Grids
- `GET /api/game/grids/` - List all crossword grids
- `GET /api/game/grids/{id}/` - Get specific grid with clues
- `GET /api/game/grids/by_difficulty/?difficulty=easy|medium|hard` - Filter grids

### Game Sessions
- `POST /api/game/games/` - Start new game session
- `GET /api/game/games/` - List user's game sessions
- `PATCH /api/game/games/{id}/submit_answer/` - Submit answer for a clue
- `PATCH /api/game/games/{id}/check_grid/` - Validate grid interlocking
- `POST /api/game/games/{id}/complete/` - Complete game and calculate score
- `POST /api/game/games/{id}/abandon/` - Abandon game
- `GET /api/game/games/{id}/progress/` - Get game progress

### Scores & Leaderboard
- `GET /api/game/scores/leaderboard/?limit=10` - Top players leaderboard
- `GET /api/game/scores/my_score/` - Current user's score
- `GET /api/game/scores/user_rank/` - Current user's rank

### Game Sharing
- `POST /api/game/shares/create_share/` - Create shareable link
- `GET /api/game/shares/view_share/?code=SHARE_CODE` - View shared game result

## Frontend Components

### Pages
1. **Game.jsx** - Main game page with grid and clues
   - Manages game state and session
   - Handles timer countdown
   - Coordinates all sub-components

### Components
1. **GameGrid.jsx** - Interactive 9x9 grid
   - Cell selection and input
   - Visual feedback for correct/incorrect/tentative entries
   - Pencil mode styling

2. **CluesList.jsx** - Expandable list of clues
   - Across and Down clues separately
   - Answer input and submission
   - Clue length indicator

3. **Timer.jsx** - Countdown timer
   - Minutes and seconds display
   - Warning mode when time is low (<1 minute)
   - Pulsing animation for urgency

4. **ScoreBoard.jsx** - Player stats and leaderboard
   - User's total points and statistics
   - Top 10 players leaderboard
   - Ranking information

## Game Features

### Core Gameplay
✅ 9x9 Grid-based puzzle interface
✅ Across and Down clue organization
✅ Word validation with interlocking letter checking
✅ Real-time answer feedback

### User Interactions
✅ Click to select grid cells and navigate
✅ Type to enter letters (auto-uppercase)
✅ Pencil mode for tentative entries
✅ Manual clue submission
✅ Grid validation check

### Scoring System
✅ +1 point per correctly solved word
✅ +0.1 points per second remaining (max 10 seconds = 1 point)
✅ No negative marking
✅ Automatic calculation on game completion

### Timer Management
✅ Configurable countdown timer (default 600 seconds)
✅ Real-time remaining time display
✅ Auto-expire games on timeout
✅ Visual warning when time is low

### Advanced Features
✅ Pencil mode for tentative answers
✅ Interlocking letter validation
✅ Check grid functionality
✅ Game completion with score calculation
✅ Share game results with unique codes
✅ Leaderboard system
✅ Player rank tracking
✅ Session persistence

## Game Logic Implementation

### Validation Functions (game_utils.py)
```python
- validate_word() - Case-insensitive answer matching
- check_interlocking_letters() - Verify intersecting letters match
- calculate_score() - Compute final score with time bonus
- is_grid_completed() - Check if all words are correct
- complete_game_session() - Finalize game and update player stats
- generate_share_code() - Create unique share link
- get_grid_pattern() - Generate grid visualization
- check_time_expired() - Monitor game time limit
```

## Database Setup Instructions

### 1. Create Database
```bash
mysql -u root -p
CREATE DATABASE team50;
USE team50;
```

### 2. Create Tables with Migrations
```bash
cd backend
python manage.py makemigrations hackathon
python manage.py migrate
```

### 3. Create Sample Data
```bash
python manage.py create_sample_puzzles
```

## Running the Application

### Backend
```bash
cd backend
python manage.py runserver 8000
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

### URLs
- Frontend: http://localhost:5173
- Backend API: http://localhost:8000/api/game/
- Admin: http://localhost:8000/admin

## Sample Game Flow

1. **User Login** → Authenticate and get session token
2. **Select Grid** → Choose puzzle from landing page
3. **Start Game** → Create new game session (10-minute timer starts)
4. **Solve Puzzle** → Fill in answers using grid or clue list
5. **Use Pencil Mode** → Mark tentative answers
6. **Check Grid** → Validate interlocking letters
7. **Complete Game** → Calculate final score with time bonus
8. **View Results** → See score, rank, and share option
9. **Leaderboard** → Check position among all players

## Testing Scenarios

### Basic Gameplay
- [ ] Can solve a simple puzzle
- [ ] Timer counts down correctly
- [ ] Answers validate correctly
- [ ] Score calculates with time bonus

### Validation
- [ ] Interlocking letters must match
- [ ] Case-insensitive answer checking
- [ ] Pencil vs regular modes work differently
- [ ] Grid completion detection works

### Edge Cases
- [ ] Time expiration auto-completes game
- [ ] Invalid interlocking shows error
- [ ] Share codes are unique
- [ ] Leaderboard updates after game completion

### UI/UX
- [ ] Responsive on mobile and desktop
- [ ] Timer warning animation activates
- [ ] Selected cells highlight correctly
- [ ] Pencil mode styling is distinct

## API Response Examples

### Start Game
```json
{
  "id": 1,
  "grid": 1,
  "user": 1,
  "status": "active",
  "start_time": "2026-01-20T12:00:00Z",
  "time_limit_seconds": 600,
  "score": 0,
  "completed_words": 0,
  "total_words": 15
}
```

### Submit Answer
```json
{
  "id": 1,
  "clue": 1,
  "user_answer": "RED",
  "is_correct": true,
  "is_pencil": false,
  "submitted_at": "2026-01-20T12:05:30Z"
}
```

### Game Complete
```json
{
  "game_session": {
    "id": 1,
    "status": "completed",
    "score": 15.5,
    "completed_words": 15,
    "total_words": 15,
    "end_time": "2026-01-20T12:10:00Z"
  },
  "completed": true,
  "final_score": 15.5
}
```

## Performance Optimization

- Grid queries optimized with `prefetch_related`
- Paginated leaderboards (20 items per page)
- Token-based authentication for stateless API
- Database indexes on frequently queried fields

## Security Measures

- Token-based authentication required for game endpoints
- CORS headers configured for frontend-backend communication
- SQL injection prevention through ORM
- Input validation on all API endpoints

## Future Enhancements

- [ ] Multiplayer real-time games
- [ ] Difficulty ratings based on player performance
- [ ] Category-based puzzle collections
- [ ] Daily challenges with bonus points
- [ ] Puzzle editor for creating custom grids
- [ ] Achievements and badges system
- [ ] Social features (follow players, challenges)
- [ ] Mobile app with offline support
- [ ] Tutorial and hints system
- [ ] Statistics and analytics dashboard

## Troubleshooting

### Database Connection Issues
```bash
# Check MySQL is running
# Verify .env file has correct credentials
# Test connection: python manage.py dbshell
```

### CORS Errors
```bash
# Update ALLOWED_HOSTS in settings.py
# Verify django-cors-headers is configured
```

### Frontend Build Issues
```bash
# Clear node_modules and reinstall
rm -rf frontend/node_modules
npm install
```

## Contributing Guidelines

1. Follow PEP 8 for Python code
2. Use ES6+ for JavaScript
3. Write descriptive commit messages
4. Add tests for new features
5. Update documentation accordingly

## License
This project is part of a hackathon evaluation. All rights reserved.

---

**Last Updated**: January 20, 2026
**Status**: Core Features Implemented, Ready for Testing
**Version**: 1.0.0
