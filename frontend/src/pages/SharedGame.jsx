import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import '../styles/SharedGame.css';
import { useAuth } from '../auth/AuthContext';

const SharedGame = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { token } = useAuth();

  const [gameData, setGameData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const shareCode = searchParams.get('code');

  /* -------------------------------
     Load shared game data
  -------------------------------- */
  useEffect(() => {
    let raw = null;

    // 1. Prefer share code from URL
    if (shareCode) {
      raw = localStorage.getItem(`share_${shareCode}`);
      if (!raw) {
        setError('Share code not found or expired');
        setLoading(false);
        return;
      }
    } 
    // 2. Fallback to last shared game
    else {
      raw = localStorage.getItem('shared_last');
      if (!raw) {
        setError('No shared game available');
        setLoading(false);
        return;
      }
    }

    try {
      const parsed = JSON.parse(raw);
      setGameData(parsed);
    } catch {
      setError('Invalid shared game data');
    } finally {
      setLoading(false);
    }
  }, [shareCode]);

  /* -------------------------------
     Actions
  -------------------------------- */
  const handlePlayNow = () => {
    navigate('/select');
  };

  /* -------------------------------
     States
  -------------------------------- */

  if (loading) {
    return (
      <div className="shared-game-container">
        <div className="loading">Loading shared result...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="shared-game-container">
        <div className="shared-card">
          <div className="error">
            <p>{error}</p>
            {!token && (
              <button
                className="play-btn"
                onClick={() => navigate('/login')}
              >
                Login to View
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  /* -------------------------------
     Render
  -------------------------------- */
  return (
    <div className="shared-game-container">
      <div className="shared-card">
        {/* Header */}
        <div className="shared-header">
          <h1>Crossword Result</h1>
          <div className="subtitle">
            Played by <strong>{gameData.user}</strong> on{' '}
            <strong>{gameData.grid}</strong>
          </div>
        </div>

        {/* Score Summary */}
        <div className="shared-score-box">
          <div className="score-item">
            <span className="label">Score</span>
            <span className="value">
              {Number(gameData.score || 0).toFixed(0)}
            </span>
          </div>

          <div className="score-item">
            <span className="label">Words</span>
            <span className="value">
              {gameData.completed_words}/{gameData.total_words}
            </span>
          </div>

          {typeof gameData.time_points === 'number' && (
            <div className="score-item">
              <span className="label">Time Bonus</span>
              <span className="value">
                +{gameData.time_points}
              </span>
            </div>
          )}
        </div>

        {/* Optional Grid Preview */}
        {gameData.grid_pattern && (
          <div className="grid-preview">
            {gameData.grid_pattern}
          </div>
        )}

        {/* Actions */}
        <div className="shared-actions">
          <button
            className="play-btn"
            onClick={handlePlayNow}
          >
            Play This Puzzle
          </button>
        </div>
      </div>
    </div>
  );
};

export default SharedGame;
