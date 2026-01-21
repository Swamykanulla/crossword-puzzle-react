import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/styleguide.css';
import GameGrid from '../components/GameGrid';

const Results = () => {
  const navigate = useNavigate();

  const [data, setData] = useState(null);
  const [shareOpen, setShareOpen] = useState(false);
  const [shareLink, setShareLink] = useState('');

  /* -------------------------------
     Load result from localStorage
  -------------------------------- */
  useEffect(() => {
    const raw = localStorage.getItem('last_result');
    if (!raw) return;

    try {
      setData(JSON.parse(raw));
    } catch {
      setData(null);
    }
  }, []);

  /* -------------------------------
     Time display (mm:ss)
  -------------------------------- */
  const timeDisplay = useMemo(() => {
    if (!data || typeof data.timeRemaining !== 'number') return '0:00';
    const minutes = Math.floor(data.timeRemaining / 60);
    const seconds = String(data.timeRemaining % 60).padStart(2, '0');
    return `${minutes}:${seconds}`;
  }, [data]);

  /* -------------------------------
     No result state
  -------------------------------- */
  if (!data) {
    return (
      <div className="landing-main">
        <div style={{ textAlign: 'center' }}>
          <h1>Crossword Puzzle</h1>
          <p>No result found. Please play a round first.</p>
          <button
            className="cta-primary"
            onClick={() => navigate('/game')}
          >
            Play Now
          </button>
        </div>
      </div>
    );
  }

  const totalWords = data.totalWords || 0;
  const correctWords = data.correctWords || 0;
  const progress =
    totalWords > 0 ? (correctWords / totalWords) * 100 : 0;

  /* -------------------------------
     Render
  -------------------------------- */
  return (
    <div className="landing-main">
      <section
        className="landing-hero"
        style={{ alignItems: 'flex-start' }}
      >
        {/* LEFT: Results */}
        <div className="landing-left">
          <div className="brand-title">Crossword Puzzle</div>
          <h1 className="hero-title">Results</h1>

          <div className="score-card">
            {/* Correct Answers */}
            <div className="score-section">
              <div className="score-label">Correct Answers</div>
              <div className="score-value-row">
                <div className="score-value">
                  {correctWords}/{totalWords}
                </div>
                <div className="score-points green">
                  +{data.wordPoints} points
                </div>
              </div>
              <div className="score-bar">
                <div
                  className="score-bar-fill"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            {/* Time Remaining */}
            <div className="score-section">
              <div className="score-label">Time Remaining</div>
              <div className="score-value-row">
                <div className="score-value">{timeDisplay}</div>
                <div className="score-subtext">
                  +0.1 points per second
                </div>
                <div className="score-points blue">
                  +{data.timePoints} points
                </div>
              </div>
            </div>

            {/* Total Score */}
            <div className="score-total">
              <div className="score-total-label">Total Score</div>
              <div className="score-total-value">
                {data.totalScore}
              </div>
            </div>

            {/* Performance */}
            <div className="perf-box">
              <div className="perf-title">Performance</div>
              <div className="perf-row">
                <span>Word Score:</span>
                <span>{data.wordPoints}</span>
              </div>
              <div className="perf-row">
                <span>Time Bonus:</span>
                <span>{data.timePoints}</span>
              </div>
              <div className="perf-row">
                <span>Total:</span>
                <span>{data.totalScore}</span>
              </div>
            </div>

            {/* Actions */}
            <div className="results-actions">
              {!shareOpen ? (
                <>
                  <button
                    className="cta-primary"
                    onClick={() => setShareOpen(true)}
                  >
                    Share Score
                  </button>
                  <button
                    className="cta-primary"
                    onClick={() => navigate('/game')}
                  >
                    Next Round
                  </button>
                </>
              ) : (
                <div className="share-box">
                  {!shareLink && (
                    <div className="share-row">
                      <button
                        className="cta-primary"
                        onClick={() => {
                          const code = Math.random()
                            .toString(36)
                            .slice(2, 8)
                            .toUpperCase();

                          const payload = {
                            user: data.user,
                            grid: data.grid?.title || 'Crossword',
                            score: data.totalScore,
                            completed_words: correctWords,
                            total_words: totalWords,
                            time_points: data.timePoints,
                            grid_pattern: null
                          };

                          localStorage.setItem(
                            `share_${code}`,
                            JSON.stringify(payload)
                          );

                          setShareLink(
                            `${window.location.origin}/share?code=${code}`
                          );
                        }}
                      >
                        Generate Link
                      </button>
                    </div>
                  )}

                  {shareLink && (
                    <>
                      <div className="share-row">
                        <button
                          className="cta-primary"
                          onClick={() => {
                            const msg = `I scored ${data.totalScore} in Crossword! Try it: ${shareLink}`;
                            window.open(
                              `https://wa.me/?text=${encodeURIComponent(msg)}`,
                              '_blank'
                            );
                          }}
                        >
                          Share on WhatsApp
                        </button>

                        <button
                          className="cta-primary"
                          onClick={() => {
                            window.open(
                              `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
                                shareLink
                              )}`,
                              '_blank'
                            );
                          }}
                        >
                          Share on Facebook
                        </button>

                        <button
                          className="cta-primary"
                          onClick={() =>
                            navigator.clipboard.writeText(shareLink)
                          }
                        >
                          Copy Link
                        </button>
                      </div>

                      <div className="share-row">
                        <button
                          className="cta-primary"
                          onClick={() => navigate('/game')}
                        >
                          Next Round
                        </button>
                      </div>
                    </>
                  )}
                </div>
              )}

              <button
                className="cta-secondary"
                onClick={() => navigate('/landing')}
              >
                Exit Game
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT: Grid Preview */}
        <div className="landing-right">
          <div className="play-card">
            <GameGrid
              grid={data.grid}
              entries={data.entries}
              selectedCell={null}
              onCellClick={() => {}}
              onAnswerChange={() => {}}
              pencilMode={false}
              feedback={data.feedback}
              reviewMode={true}
            />
          </div>
        </div>
      </section>
    </div>
  );
};

export default Results;
