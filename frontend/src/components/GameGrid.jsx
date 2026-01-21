import React from 'react';
import '../styles/GameGrid.css';

const GameGrid = ({
  grid,
  entries,
  selectedCell,
  onCellClick,
  onAnswerChange,
  pencilMode,
  feedback,
  reviewMode
}) => {
  const gridSize = grid?.grid_size || 9;
  const gridCells = Array(gridSize * gridSize).fill(null);

  // Build map of clue positions
  const cluePositions = {};

  grid?.clues?.forEach(clue => {
    if (clue.direction === 'across') {
      for (let i = 0; i < clue.answer_length; i++) {
        const pos = `${clue.start_row},${clue.start_col + i}`;
        if (!cluePositions[pos]) cluePositions[pos] = {};
        cluePositions[pos].across = { id: clue.id, index: i };
      }
    } else if (clue.direction === 'down') {
      for (let i = 0; i < clue.answer_length; i++) {
        const pos = `${clue.start_row + i},${clue.start_col}`;
        if (!cluePositions[pos]) cluePositions[pos] = {};
        cluePositions[pos].down = { id: clue.id, index: i };
      }
    }
  });

  const handleCellClick = (row, col) => {
    const pos = `${row},${col}`;
    const cellData = cluePositions[pos];
    if (!cellData) return;

    let direction = selectedCell?.direction || 'across';

    // Toggle direction on same cell click
    if (
      selectedCell &&
      selectedCell.row === row &&
      selectedCell.col === col
    ) {
      direction = direction === 'across' ? 'down' : 'across';
    }

    // Force valid direction
    if (direction === 'across' && !cellData.across) direction = 'down';
    if (direction === 'down' && !cellData.down) direction = 'across';

    const clueId =
      direction === 'across'
        ? cellData.across?.id
        : cellData.down?.id;

    if (clueId) {
      onCellClick(row, col, clueId, direction);
    }
  };

  return (
    <div className="game-grid-container">
      <div
        className="grid"
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${gridSize}, 1fr)`,
          gap: '1px',
          backgroundColor: '#000'
        }}
      >
        {gridCells.map((_, index) => {
          const row = Math.floor(index / gridSize);
          const col = index % gridSize;
          const pos = `${row},${col}`;
          const cellData = cluePositions[pos];

          // Black cell
          if (!cellData) {
            return (
              <div
                key={index}
                className="grid-cell black-cell"
              />
            );
          }

          const isSelected =
            selectedCell &&
            selectedCell.row === row &&
            selectedCell.col === col;

          // Determine displayed and expected characters
          let displayChar = '';
          let expectedChar = '';
          if (cellData.across) {
            const entry = entries[cellData.across.id] || '';
            displayChar = entry[cellData.across.index] || '';
            const clue = grid.clues.find(c => c.id === cellData.across.id);
            expectedChar = clue?.answer?.[cellData.across.index] || '';
          } else if (cellData.down) {
            const entry = entries[cellData.down.id] || '';
            displayChar = entry[cellData.down.index] || '';
            const clue = grid.clues.find(c => c.id === cellData.down.id);
            expectedChar = clue?.answer?.[cellData.down.index] || '';
          }

          // Feedback class
          const fbClass =
            feedback && feedback[pos]
              ? feedback[pos] === 'correct'
                ? 'correct'
                : 'incorrect'
              : '';

          // Highlight active clue
          const isHighlighted =
            selectedCell &&
            (
              (selectedCell.direction === 'across' &&
                cellData.across &&
                cellData.across.id === selectedCell.clueId) ||
              (selectedCell.direction === 'down' &&
                cellData.down &&
                cellData.down.id === selectedCell.clueId)
            );

          const clueNumber = grid.clues.find(
            c => c.start_row === row && c.start_col === col
          )?.number;

          return (
            <div
              key={index}
              className={`grid-cell white-cell
                ${isSelected ? 'selected' : ''}
                ${isHighlighted ? 'highlighted' : ''}`}
              onClick={() => handleCellClick(row, col)}
            >
              <div className="cell-number">
                {clueNumber}
              </div>

              <input
                className={`cell-input ${pencilMode ? 'pencil' : 'pen'} ${fbClass}`}
                readOnly={reviewMode}
                maxLength={1}
                value={reviewMode && fbClass === 'incorrect' ? expectedChar : displayChar}
                onChange={(e) => {
                  if (!reviewMode) {
                    const val = e.target.value.toUpperCase().replace(/[^A-Z]/g, '');
                    const ch = val.slice(-1);
                    onAnswerChange(row, col, ch);
                  }
                }}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default GameGrid;
