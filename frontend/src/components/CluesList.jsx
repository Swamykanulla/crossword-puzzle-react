import React, { useState } from 'react';
import '../styles/CluesList.css';

const CluesList = ({ clues, entries, onAnswerChange, onSubmit }) => {
  const [expandedClue, setExpandedClue] = useState(null);

  return (
    <div className="clues-list">
      {clues.map(clue => (
        <div key={clue.id} className="clue-item">
          <div 
            className="clue-header"
            onClick={() => setExpandedClue(expandedClue === clue.id ? null : clue.id)}
          >
            <span className="clue-number">{clue.number}</span>
            <span className="clue-text">{clue.text}</span>
            <span className="clue-length">({clue.answer_length})</span>
          </div>

          {expandedClue === clue.id && (
            <div className="clue-answer">
              <input
                type="text"
                value={entries[clue.id] || ''}
                onChange={(e) => onAnswerChange(clue.id, e.target.value.toUpperCase())}
                placeholder="Enter answer"
                className="answer-input"
              />
              <button 
                onClick={() => onSubmit(clue.id)}
                className="submit-btn"
              >
                Submit
              </button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export default CluesList;
