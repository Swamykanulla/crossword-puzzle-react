# Crossword Game - Quick Start Guide

## Project Structure

```
backend/
  ├── hackathon/
  │   ├── models.py           # Database models (7 models)
  │   ├── game_views.py       # Game API viewsets
  │   ├── game_utils.py       # Game logic and validation
  │   ├── serializers.py      # API serializers
  │   ├── urls.py             # API routes
  │   ├── db_router.py        # Database routing
  │   └── management/commands/
  │       └── create_sample_puzzles.py
  └── manage.py

frontend/
  ├── src/
  │   ├── pages/
  │   │   ├── Game.jsx        # Main game page
  │   │   ├── LoginPage.jsx   # Authentication
  │   │   └── LandingPage.jsx # Grid selection
  │   ├── components/
  │   │   ├── GameGrid.jsx    # Interactive grid
  │   │   ├── CluesList.jsx   # Clues display
  │   │   ├── Timer.jsx       # Countdown timer
  │   │   └── ScoreBoard.jsx  # Leaderboard
  │   ├── styles/
  │   │   ├── Game.css
  │   │   ├── GameGrid.css
  │   │   ├── CluesList.css
  │   │   ├── Timer.css
  │   │   └── ScoreBoard.css
  │   └── App.jsx
  ├── package.json
  └── vite.config.js
```

## Installation & Setup

### 1. Backend Setup

```bash
cd backend

# Install dependencies
pip install -r requirements.txt

# Additional packages already installed:
# - Django 5.2.3
# - djangorestframework 3.16.0
# - django-cors-headers 4.7.0
# - PyMySQL (MySQL adapter)
# - Pillow (image support)

# Apply migrations
python manage.py migrate

# Create sample puzzles
python manage.py create_sample_puzzles

# Start server
python manage.py runserver 8000
```

### 2. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

## Key Features Implemented

### ✅ Complete Backend
- 7 Django models for complete game functionality
- 4 API ViewSets with full CRUD operations
- Game validation and scoring logic
- Leaderboard system
- Share functionality

### ✅ Complete Frontend
- 1 main game page with responsive layout
- 4 reusable components
- 5 specialized CSS files with modern styling
- Real-time timer with visual warnings
- Grid input with interlocking validation

### ✅ Game Mechanics
- 9x9 crossword grid with interactive cells
- Across and Down clue system
- Pencil mode for tentative answers
- Answer validation with interlocking checks
- Scoring system with time bonuses
- Configurable 10-minute countdown timer

### ✅ User Experience
- Real-time feedback on answers
- Visual grid highlighting
- Expandable clue lists
- Leaderboard ranking
- Share game results
- Player statistics

## API Endpoints Summary

### Games
- `POST /api/game/games/` - Start new game
- `PATCH /api/game/games/{id}/submit_answer/` - Submit answer
- `PATCH /api/game/games/{id}/check_grid/` - Validate grid
- `POST /api/game/games/{id}/complete/` - Finish game

### Grids
- `GET /api/game/grids/` - List all grids
- `GET /api/game/grids/{id}/` - Get grid details
- `GET /api/game/grids/by_difficulty/` - Filter by difficulty

### Scores
- `GET /api/game/scores/leaderboard/` - Top players
- `GET /api/game/scores/my_score/` - User score
- `GET /api/game/scores/user_rank/` - User rank

### Share
- `POST /api/game/shares/create_share/` - Create share link
- `GET /api/game/shares/view_share/` - View shared result

## Database Models

1. **CrosswordGrid** - Puzzle container (9x9)
2. **Clue** - Individual clue (Across/Down)
3. **GameSession** - Player's game instance
4. **GridEntry** - Answer to a clue
5. **PlayerScore** - Leaderboard entry
6. **GameShare** - Share link for results
7. Plus existing auth models (AppUser, AppUserMember, AuthSession, OtpChallenge)

## Playing the Game

1. **Login** at `/login`
2. **Select Grid** from landing page
3. **Click cell** or **expand clue** to enter answer
4. **Use Pencil** button to toggle pencil mode
5. **Check Grid** to validate interlocking letters
6. **Complete** to finish and calculate score
7. **View Results** with share option
8. **Check Leaderboard** to see your rank

## Sample Data

The `create_sample_puzzles` command creates:
- 1 complete 9x9 crossword puzzle
- 5 Across clues (RED, TIGER, HOT, IN, CAN)
- 5 Down clues (UP, CAT, SEA, APPLE, BARK)
- Ready for immediate testing

## Configuration

### Backend (.env)
```
SECRET_KEY=your-secret-key
DB_NAME=team50
DB_USER=team50
DB_PASSWORD=your-password
DB_HOST=your-host
DB_PORT=3306
```

### Frontend API
- Backend base URL: `http://localhost:8000`
- API prefix: `/api/game/`
- Auth header: `Authorization: Bearer {token}`

## Performance Notes

- Grid queries use `prefetch_related` for clues
- Pagination on leaderboards (20 items/page)
- Indexed database fields for fast queries
- CSS Grid for responsive layout
- Efficient state management in React

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Troubleshooting

### Port Already in Use
```bash
# Backend (change port)
python manage.py runserver 8001

# Frontend (already tries alternative ports)
npm run dev
```

### Database Errors
```bash
# Verify MySQL is running and accessible
mysql -u team50 -p team50

# Recreate migrations
python manage.py migrate --fake-initial
```

### CORS Issues
- Check ALLOWED_HOSTS in settings.py
- Verify frontend URL in CORS configuration
- Check django-cors-headers middleware order

## Next Steps

1. Test all game features
2. Create more sample puzzles
3. Implement authentication persistence
4. Add puzzle difficulty algorithm
5. Implement caching for leaderboards
6. Add user profile pages
7. Create admin dashboard

## Support

For issues or questions:
1. Check IMPLEMENTATION_GUIDE.md for detailed docs
2. Review API endpoint documentation
3. Check browser console for frontend errors
4. Check Django logs for backend errors

---

**Version**: 1.0.0
**Last Updated**: January 20, 2026
**Status**: ✅ Ready for Testing
