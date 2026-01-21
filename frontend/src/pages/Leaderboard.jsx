import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/Leaderboard.css';
import { useAuth } from '../auth/AuthContext';

const Leaderboard = () => {
  const [scores, setScores] = useState([]);
  const [userRank, setUserRank] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const { token, user } = useAuth();

  useEffect(() => {
    try {
      const raw = localStorage.getItem('scores');
      const list = raw ? JSON.parse(raw) : [];
      list.sort((a, b) => b.total_points - a.total_points);
      setScores(list);
      const idx = list.findIndex(s => s.username === user?.username);
      if (idx >= 0) {
        setUserRank({ rank: idx + 1, total_points: list[idx].total_points });
      } else {
        setUserRank(null);
      }
    } catch (err) {
      setError('Could not load local scores');
    } finally {
      setLoading(false);
    }
  }, [token, user]);

  if (loading) return <div className="loading">Loading leaderboard...</div>;

  return (
    <div className="leaderboard-container">
      <div className="leaderboard-header">
        <h1>🏆 Leaderboard</h1>
        <button onClick={() => navigate('/select')} className="back-btn">
          Back to Games
        </button>
      </div>

      {error && <div className="error">{error}</div>}

      {userRank && (
        <div className="user-rank-card">
          <h3>Your Stats</h3>
          <div className="rank-stats">
            <div className="stat">
              <span className="label">Rank</span>
              <span className="value">#{userRank.rank}</span>
            </div>
            <div className="stat">
              <span className="label">Total Points</span>
              <span className="value">{userRank.total_points}</span>
            </div>
          </div>
        </div>
      )}

      <div className="scores-list">
        <table>
          <thead>
            <tr>
              <th>Rank</th>
              <th>Player</th>
              <th>Points</th>
              <th>Games Won</th>
            </tr>
          </thead>
          <tbody>
            {scores.map((score, index) => (
              <tr key={score.username} className={score.username === user?.username ? 'highlight' : ''}>
                <td className="rank-cell">
                  {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : index + 1}
                </td>
                <td className="player-cell">{score.username}</td>
                <td className="points-cell">{score.total_points}</td>
                <td className="won-cell">{score.total_games_won || 0}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Leaderboard;
