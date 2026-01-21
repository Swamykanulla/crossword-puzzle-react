import React, { useState, useEffect } from 'react';
import '../styles/ScoreBoard.css';
import { httpJson } from '../api/http';
import { useAuth } from '../auth/AuthContext';

const ScoreBoard = ({ gridId }) => {
  const [leaderboard, setLeaderboard] = useState([]);
  const [userScore, setUserScore] = useState(null);
  const [loading, setLoading] = useState(true);
  const { token } = useAuth();

  useEffect(() => {
    const fetchLeaderboard = async () => {
        try {
          const [leaderboardData, myScoreData] = await Promise.all([
            httpJson('/api/game/scores/leaderboard/?limit=10', { token }),
            httpJson('/api/game/scores/user_rank/', { token })
          ]);
    
          setLeaderboard(leaderboardData.results || leaderboardData);
          setUserScore(myScoreData);
        } catch (err) {
          console.error('Error fetching scores:', err);
        } finally {
          setLoading(false);
        }
      };

    if (token) {
        fetchLeaderboard();
    }
  }, [token]);

  if (loading) return <div className="scoreboard loading">Loading scores...</div>;

  return (
    <div className="scoreboard">
      {userScore && (
        <div className="user-score">
          <h4>Your Stats</h4>
          <div className="score-item">
            <span className="label">Rank:</span>
            <span className="value">#{userScore.rank}</span>
          </div>
          <div className="score-item">
            <span className="label">Total Points:</span>
            <span className="value">{userScore.total_points}</span>
          </div>
        </div>
      )}

      <div className="leaderboard">
        <h4>Top Players</h4>
        <table className="leaderboard-table">
          <thead>
            <tr>
              <th>Rank</th>
              <th>Player</th>
              <th>Points</th>
            </tr>
          </thead>
          <tbody>
            {leaderboard.map((player, index) => (
              <tr key={player.id} className={player.user?.username === userScore?.user?.username ? 'current-user' : ''}>
                <td className="rank">#{index + 1}</td>
                <td className="player-name">{player.user.username}</td>
                <td className="points">{player.total_points}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ScoreBoard;
