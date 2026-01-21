import React from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/GridSelector.css';

const GridSelector = () => {
  const navigate = useNavigate();

  const localGrids = [
    { id: 'local-1', title: 'Round 1', difficulty: 'easy', description: 'Starter puzzle', total_clues: 10, grid_size: 9 },
    { id: 'local-2', title: 'Round 2', difficulty: 'medium', description: 'Balanced challenge', total_clues: 10, grid_size: 9 },
    { id: 'local-3', title: 'Round 3', difficulty: 'hard', description: 'Harder grid', total_clues: 10, grid_size: 9 }
  ];

  const handlePlayClick = () => {
    navigate('/game');
  };

  return (
    <div className="grid-selector">
      <div className="selector-header">
        <h1>Crossword Puzzles</h1>
      </div>

      <div className="grids-grid">
        {localGrids.map(grid => (
          <div key={grid.id} className="grid-card">
            <div className="card-header">
              <h3>{grid.title}</h3>
              <span className={`difficulty ${grid.difficulty}`}>{grid.difficulty}</span>
            </div>
            
            <div className="card-body">
              {grid.description && <p>{grid.description}</p>}
              <div className="grid-stats">
                <div className="stat">
                  <span className="label">Clues:</span>
                  <span className="value">{grid.total_clues}</span>
                </div>
                <div className="stat">
                  <span className="label">Size:</span>
                  <span className="value">{grid.grid_size}x{grid.grid_size}</span>
                </div>
              </div>
            </div>

            <button 
              className="play-btn"
              onClick={handlePlayClick}
            >
              Play Now
            </button>
          </div>
        ))}
      </div>

      {localGrids.length === 0 && (
        <div className="no-grids">
          <p>No puzzles available</p>
        </div>
      )}
    </div>
  );
};

export default GridSelector;
