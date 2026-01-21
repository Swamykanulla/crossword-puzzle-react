import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/Game.css';
import GameGrid from '../components/GameGrid';
import CluesList from '../components/CluesList';
import Timer from '../components/Timer';
import { useAuth } from '../auth/AuthContext';

const Game = () => {
  const navigate = useNavigate();
  const { token, user } = useAuth();
  const [grid, setGrid] = useState(null);
  const [entries, setEntries] = useState({});
  const [selectedCell, setSelectedCell] = useState(null);
  const [selectedDirection, setSelectedDirection] = useState('across');
  const [timeRemaining, setTimeRemaining] = useState(600);
  const [pencilMode, setPencilMode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showCompletionModal, setShowCompletionModal] = useState(false);
  const [finalScore, setFinalScore] = useState(null);
  const [reviewMode, setReviewMode] = useState(false);
  const [feedback, setFeedback] = useState({});
  const [checkSummary, setCheckSummary] = useState(null);

  const PUZZLES = [
    {
      id: 'local-1',
      title: 'Round 1',
      grid_size: 9,
      clues: [
        { id: 'A1', number: 1, direction: 'across', text: 'Domestic feline', answer: 'CAT', answer_length: 3, start_row: 0, start_col: 0 },
        { id: 'A2', number: 2, direction: 'across', text: 'Headwear', answer: 'HAT', answer_length: 3, start_row: 0, start_col: 4 },
        { id: 'A3', number: 3, direction: 'across', text: 'Woody plant', answer: 'TREE', answer_length: 4, start_row: 2, start_col: 0 },
        { id: 'A4', number: 4, direction: 'across', text: 'Large body of water', answer: 'SEA', answer_length: 3, start_row: 4, start_col: 2 },
        { id: 'A5', number: 5, direction: 'across', text: 'Writing fluid', answer: 'INK', answer_length: 3, start_row: 6, start_col: 5 },
        { id: 'D1', number: 1, direction: 'down', text: 'Bed companion', answer: 'COT', answer_length: 3, start_row: 0, start_col: 0 },
        { id: 'D2', number: 2, direction: 'down', text: 'Farm bird', answer: 'HEN', answer_length: 3, start_row: 0, start_col: 4 },
        { id: 'D3', number: 3, direction: 'down', text: 'Small insect', answer: 'ANT', answer_length: 3, start_row: 0, start_col: 5 },
        { id: 'D4', number: 4, direction: 'down', text: 'Star at day', answer: 'SUN', answer_length: 3, start_row: 4, start_col: 2 },
        { id: 'D5', number: 5, direction: 'down', text: 'Frozen water', answer: 'ICE', answer_length: 3, start_row: 6, start_col: 5 }
      ]
    },
    {
      id: 'local-2',
      title: 'Round 2',
      grid_size: 9,
      clues: [
        { id: 'A1', number: 1, direction: 'across', text: 'Yellow fruit', answer: 'BANANA', answer_length: 6, start_row: 0, start_col: 0 },
        { id: 'A2', number: 2, direction: 'across', text: 'Canine', answer: 'DOG', answer_length: 3, start_row: 0, start_col: 7 },
        { id: 'A3', number: 3, direction: 'across', text: 'Writing tool', answer: 'PEN', answer_length: 3, start_row: 3, start_col: 3 },
        { id: 'A4', number: 4, direction: 'across', text: 'Opposite of old', answer: 'NEW', answer_length: 3, start_row: 5, start_col: 1 },
        { id: 'A5', number: 5, direction: 'across', text: 'Planet we live on', answer: 'EARTH', answer_length: 5, start_row: 7, start_col: 2 },
        { id: 'D1', number: 1, direction: 'down', text: 'Hot drink', answer: 'TEA', answer_length: 3, start_row: 0, start_col: 3 },
        { id: 'D2', number: 2, direction: 'down', text: 'Feline', answer: 'CAT', answer_length: 3, start_row: 0, start_col: 7 },
        { id: 'D3', number: 3, direction: 'down', text: 'Computer brain', answer: 'CPU', answer_length: 3, start_row: 3, start_col: 3 },
        { id: 'D4', number: 4, direction: 'down', text: 'Rain protector', answer: 'UMBRELLA', answer_length: 8, start_row: 1, start_col: 1 },
        { id: 'D5', number: 5, direction: 'down', text: 'Not false', answer: 'TRUE', answer_length: 4, start_row: 2, start_col: 5 }
      ]
    },
    {
      id: 'local-3',
      title: 'Round 3',
      grid_size: 9,
      clues: [
        { id: 'A1', number: 1, direction: 'across', text: 'Coding language', answer: 'PYTHON', answer_length: 6, start_row: 0, start_col: 1 },
        { id: 'A2', number: 2, direction: 'across', text: 'Opposite of night', answer: 'DAY', answer_length: 3, start_row: 2, start_col: 4 },
        { id: 'A3', number: 3, direction: 'across', text: 'Sea creature', answer: 'EEL', answer_length: 3, start_row: 4, start_col: 0 },
        { id: 'A4', number: 4, direction: 'across', text: 'Quick look', answer: 'GLANCE', answer_length: 6, start_row: 6, start_col: 2 },
        { id: 'A5', number: 5, direction: 'across', text: 'Color of grass', answer: 'GREEN', answer_length: 5, start_row: 8, start_col: 3 },
        { id: 'D1', number: 1, direction: 'down', text: 'Flying mammal', answer: 'BAT', answer_length: 3, start_row: 0, start_col: 4 },
        { id: 'D2', number: 2, direction: 'down', text: 'Frozen dessert', answer: 'ICECREAM', answer_length: 8, start_row: 1, start_col: 1 },
        { id: 'D3', number: 3, direction: 'down', text: 'Write quickly', answer: 'JOT', answer_length: 3, start_row: 3, start_col: 5 },
        { id: 'D4', number: 4, direction: 'down', text: 'Unit of time', answer: 'SECOND', answer_length: 6, start_row: 2, start_col: 6 },
        { id: 'D5', number: 5, direction: 'down', text: 'Bird sound', answer: 'TWEET', answer_length: 5, start_row: 0, start_col: 8 }
      ]
    }
  ];

  useEffect(() => {
    const pick = PUZZLES[Math.floor(Math.random() * PUZZLES.length)];
    const newEntries = {};
    pick.clues.forEach(c => { newEntries[c.id] = ''.padEnd(c.answer_length, ' '); });
    setGrid(pick);
    setEntries(newEntries);
    setLoading(false);
    setError(null);
    setTimeRemaining(600);
    setReviewMode(false);
    setFeedback({});
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeRemaining(prev => {
        if (prev <= 1) {
          handleCompleteGame();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const evaluateFeedback = (currentEntries) => {
    const fb = {};
    grid.clues.forEach(clue => {
      for (let i = 0; i < clue.answer_length; i++) {
        const row = clue.direction === 'across' ? clue.start_row : clue.start_row + i;
        const col = clue.direction === 'across' ? clue.start_col + i : clue.start_col;
        const pos = `${row},${col}`;
        const expected = clue.answer[i] || ' ';
        let actual = ' ';
        if (clue.direction === 'across') {
          actual = (currentEntries[clue.id] || '')[i] || ' ';
        } else {
          actual = (currentEntries[clue.id] || '')[i] || ' ';
        }
        const prev = fb[pos];
        const isCorrect = expected === actual;
        fb[pos] = prev === 'incorrect' ? 'incorrect' : (isCorrect ? 'correct' : 'incorrect');
      }
    });
    return fb;
  };

  const handleCellClick = (row, col, clueId, direction) => {
    setSelectedCell({ row, col, clueId, direction });
    setSelectedDirection(direction || 'across');
  };

  const handleAnswerChange = (clueId, answer) => {
    const clue = grid.clues.find(c => c.id === clueId);
    if (!clue) return;

    setEntries(prev => {
        const newEntries = { ...prev, [clueId]: answer };
        
        for (let i = 0; i < clue.answer_length; i++) {
            const char = answer[i] || ' ';
            const row = clue.direction === 'across' ? clue.start_row : clue.start_row + i;
            const col = clue.direction === 'across' ? clue.start_col + i : clue.start_col;
            
            grid.clues.forEach(otherClue => {
                if (otherClue.id === clueId) return;
                
                let isMatch = false;
                let index = -1;
                
                if (otherClue.direction === 'across') {
                     if (otherClue.start_row === row && col >= otherClue.start_col && col < otherClue.start_col + otherClue.answer_length) {
                         isMatch = true;
                         index = col - otherClue.start_col;
                     }
                } else {
                     if (otherClue.start_col === col && row >= otherClue.start_row && row < otherClue.start_row + otherClue.answer_length) {
                         isMatch = true;
                         index = row - otherClue.start_row;
                     }
                }
                
                if (isMatch) {
                    const currentOtherAnswer = newEntries[otherClue.id] || ' '.repeat(otherClue.answer_length);
                    let padded = currentOtherAnswer.padEnd(otherClue.answer_length, ' ');
                    const chars = padded.split('');
                    chars[index] = char;
                    newEntries[otherClue.id] = chars.join('');
                }
            });
        }
        return newEntries;
    });
  };

  const handleCellInput = (row, col, char) => {
    setEntries(prev => {
        const newEntries = { ...prev };
        
        grid.clues.forEach(clue => {
            let isMatch = false;
            let index = -1;
            
            if (clue.direction === 'across') {
                if (clue.start_row === row && col >= clue.start_col && col < clue.start_col + clue.answer_length) {
                isMatch = true;
                index = col - clue.start_col;
                }
            } else {
                if (clue.start_col === col && row >= clue.start_row && row < clue.start_row + clue.answer_length) {
                isMatch = true;
                index = row - clue.start_row;
                }
            }
            
            if (isMatch) {
                const currentAnswer = newEntries[clue.id] || ' '.repeat(clue.answer_length);
                let padded = currentAnswer.padEnd(clue.answer_length, ' ');
                const chars = padded.split('');
                chars[index] = char || ' '; 
                newEntries[clue.id] = chars.join('');
            }
        });
        return newEntries;
    });
  };

  const handleSubmitAnswer = (clueId) => {
    const clue = grid.clues.find(c => c.id === clueId);
    if (!clue) return;

    const answer = (entries[clueId] || '').toUpperCase().padEnd(clue.answer_length, ' ');
    setEntries(prev => {
      const newEntries = { ...prev, [clueId]: answer };
      for (let i = 0; i < clue.answer_length; i++) {
        const char = answer[i] || ' ';
        const row = clue.direction === 'across' ? clue.start_row : clue.start_row + i;
        const col = clue.direction === 'across' ? clue.start_col + i : clue.start_col;
        grid.clues.forEach(otherClue => {
          if (otherClue.id === clueId) return;
          let isMatch = false;
          let index = -1;
          if (otherClue.direction === 'across') {
            if (otherClue.start_row === row && col >= otherClue.start_col && col < otherClue.start_col + otherClue.answer_length) {
              isMatch = true;
              index = col - otherClue.start_col;
            }
          } else {
            if (otherClue.start_col === col && row >= otherClue.start_row && row < otherClue.start_row + otherClue.answer_length) {
              isMatch = true;
              index = row - otherClue.start_row;
            }
          }
          if (isMatch) {
            const currentOtherAnswer = newEntries[otherClue.id] || ' '.repeat(otherClue.answer_length);
            let padded = currentOtherAnswer.padEnd(otherClue.answer_length, ' ');
            const chars = padded.split('');
            chars[index] = char;
            newEntries[otherClue.id] = chars.join('');
          }
        });
      }
      return newEntries;
    });
    const fb = evaluateFeedback({ ...entries, [clueId]: answer });
    setFeedback(fb);
  };

  const handleCheckGrid = () => {
    const fb = evaluateFeedback(entries);
    setFeedback(fb);
    const correctWords = grid.clues.filter(clue => (entries[clue.id] || '').trim() === clue.answer).length;
    setCheckSummary(`${correctWords}/${grid.clues.length}`);
  };

  const handleCompleteGame = () => {
    const fb = evaluateFeedback(entries);
    setFeedback(fb);
    setReviewMode(true);
    const correctWords = grid.clues.filter(clue => (entries[clue.id] || '').trim() === clue.answer).length;
    const timePoints = Number((0.1 * timeRemaining).toFixed(2));
    const totalScore = Number((correctWords + timePoints).toFixed(2));
    try {
      const raw = localStorage.getItem('scores');
      const list = raw ? JSON.parse(raw) : [];
      const username = user?.username || 'You';
      const idx = list.findIndex(s => s.username === username);
      if (idx >= 0) {
        list[idx].total_points += totalScore;
        list[idx].total_games_won = (list[idx].total_games_won || 0) + 1;
      } else {
        list.push({ username, total_points: totalScore, total_games_won: 1 });
      }
      localStorage.setItem('scores', JSON.stringify(list));
      const resultPayload = {
        user: username,
        grid,
        entries,
        feedback: fb,
        timeRemaining,
        correctWords,
        totalWords: grid.clues.length,
        wordPoints: correctWords,
        timePoints,
        totalScore: totalScore
      };
      localStorage.setItem('last_result', JSON.stringify(resultPayload));
      localStorage.setItem('shared_last', JSON.stringify({
        user: username,
        grid: grid.title || 'Crossword',
        score: totalScore,
        completed_words: correctWords,
        total_words: grid.clues.length,
        time_points: timePoints,
        grid_pattern: null
      }));
    } catch {}
    navigate('/results');
  };

  const startNextRound = () => {
    const pick = PUZZLES[Math.floor(Math.random() * PUZZLES.length)];
    const newEntries = {};
    pick.clues.forEach(c => { newEntries[c.id] = ''.padEnd(c.answer_length, ' '); });
    setGrid(pick);
    setEntries(newEntries);
    setTimeRemaining(600);
    setReviewMode(false);
    setFeedback({});
    setShowCompletionModal(false);
    setFinalScore(null);
    setSelectedCell(null);
    setSelectedDirection('across');
  };

  if (loading) return <div className="loading">Loading game...</div>;
  if (error) return <div className="error">Error: {error}</div>;
  if (!grid) return <div className="error">No grid available</div>;

  const acrossClues = grid.clues.filter(c => c.direction === 'across');
  const downClues = grid.clues.filter(c => c.direction === 'down');

  return (
    <div className="game-container">
      <div className="game-header">
        <h1>Crossword Puzzle</h1>
        <div className="game-controls">
          <Timer timeRemaining={timeRemaining} />
          {checkSummary && (
            <div style={{ marginLeft: 10, padding: '8px 12px', borderRadius: 8, background: '#ffffff22', color: '#fff', border: '1px solid #ffffff55' }}>
              {checkSummary} correct
            </div>
          )}
          <button onClick={() => setPencilMode(!pencilMode)} className={`pencil-btn ${pencilMode ? 'active' : ''}`}>
            ✏️ Pencil {pencilMode ? 'ON' : 'OFF'}
          </button>
          <button onClick={handleCheckGrid} className="check-btn">Check</button>
          <button onClick={handleCompleteGame} className="complete-btn">Complete</button>
        </div>
      </div>

      <div className="game-content">
        <div className="grid-section">
          <GameGrid 
            grid={grid}
            entries={entries}
            selectedCell={selectedCell}
            onCellClick={handleCellClick}
            onAnswerChange={handleCellInput}
            pencilMode={pencilMode}
            feedback={feedback}
            reviewMode={reviewMode}
          />
        </div>

        <div className="clues-section">
          <div className="clues-container">
            <div className="clues-column">
              <h3>ACROSS</h3>
              <CluesList 
                clues={acrossClues}
                entries={entries}
                onAnswerChange={handleAnswerChange}
                onSubmit={handleSubmitAnswer}
              />
            </div>

            <div className="clues-column">
              <h3>DOWN</h3>
              <CluesList 
                clues={downClues}
                entries={entries}
                onAnswerChange={handleAnswerChange}
                onSubmit={handleSubmitAnswer}
              />
            </div>
          </div>
        </div>
      </div>

      
    </div>
  );
};

export default Game;
