import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';
import '../styles/styleguide.css';

function LandingPage() {
  const navigate = useNavigate();
  const { user, member, signOut } = useAuth();

  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  /* -------------------------------
     Close dropdown on outside click
  -------------------------------- */
  useEffect(() => {
    function handleClickOutside(e) {
      if (!menuRef.current) return;
      if (!menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () =>
      document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  /* -------------------------------
     Logout
  -------------------------------- */
  async function onLogout() {
    await signOut();
    navigate('/login');
  }

  /* -------------------------------
     Render
  -------------------------------- */
  return (
    <div className="landing-shell">
      {/* Top Bar */}
      <div className="landing-topbar">
        <div className="landing-team">
          Team No: {user?.team_no ?? '--'}
        </div>

        <div className="dropdown" ref={menuRef}>
          <button
            className="landing-userbtn"
            type="button"
            aria-expanded={menuOpen}
            aria-haspopup="true"
            onClick={() => setMenuOpen((v) => !v)}
          >
            <i className="bi bi-person-circle" />
          </button>

          <ul
            className={`dropdown-menu dropdown-menu-end landing-dropdown${
              menuOpen ? ' show' : ''
            }`}
          >
            <li className="px-3 pt-2 pb-1">
              <div className="landing-userline">
                <i className="bi bi-person-circle" />
                <div>
                  <div className="landing-username">
                    {member?.name || '--'}
                  </div>
                  <div className="landing-userdetail">
                    {member?.email || '--'}
                  </div>
                  <div className="landing-userdetail">
                    {member?.phone || '--'}
                  </div>
                  <div className="landing-userdetail">
                    {member?.member_id || '--'}
                  </div>
                </div>
              </div>
            </li>

            <li>
              <hr className="dropdown-divider" />
            </li>

            <li className="px-3 pb-3">
              <button
                className="cta-secondary"
                type="button"
                onClick={onLogout}
              >
                Logout
              </button>
            </li>
          </ul>
        </div>
      </div>

      {/* Main Content */}
      <main className="landing-main" aria-live="polite">
        {/* Hero */}
        <section className="landing-hero">
          <div className="landing-left">
            <div className="brand-title">Crossword Puzzle</div>

            <h1 className="hero-title">
              Welcome to <br />
              Crossword Puzzle
            </h1>

            <p className="hero-subtext">
              Challenge your mind with our classic crossword puzzle game.
              Solve 9×9 grids using clever clues and earn points based on
              speed and accuracy.
            </p>

            {/* Features */}
            <div className="feature-list">
              <div className="feature-item">
                <div className="feature-icon">⚡</div>
                <div className="feature-content">
                  <div className="feature-title">
                    5-Minute Challenge
                  </div>
                  <div className="feature-desc">
                    Race against the clock with timed challenges
                  </div>
                </div>
              </div>

              <div className="feature-item">
                <div className="feature-icon">✔</div>
                <div className="feature-content">
                  <div className="feature-title">
                    Instant Feedback
                  </div>
                  <div className="feature-desc">
                    See immediately if answers are correct
                  </div>
                </div>
              </div>

              <div className="feature-item">
                <div className="feature-icon">📊</div>
                <div className="feature-content">
                  <div className="feature-title">
                    Score & Share
                  </div>
                  <div className="feature-desc">
                    Share your achievements with friends
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Play Card */}
          <div className="landing-right">
            <div className="play-card">
              <div className="play-icon">▶</div>
              <div className="play-title">Ready to Play?</div>
              <div className="play-desc">
                Test your vocabulary and problem-solving skills in
                our crossword challenges.
              </div>

              <button
                className="cta-primary"
                onClick={() => navigate('/game')}
              >
                Let&apos;s Go!
              </button>

              <div className="stats-row">
                <div className="stat-card">
                  <div className="stat-value">9×9</div>
                  <div className="stat-label">Grid Size</div>
                </div>
                <div className="stat-card">
                  <div className="stat-value">5</div>
                  <div className="stat-label">Minutes</div>
                </div>
                <div className="stat-card">
                  <div className="stat-value">∞</div>
                  <div className="stat-label">Levels</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* How To Play */}
        <section className="how-to">
          <div className="how-header">
            <div className="how-title">How to Play</div>
          </div>

          <div className="how-steps">
            <div className="how-step">
              <div className="step-title">1. Read Clues</div>
              <div className="step-desc">
                Carefully read Across and Down clues.
              </div>
            </div>

            <div className="how-step">
              <div className="step-title">2. Fill the Grid</div>
              <div className="step-desc">
                Click cells and type letters that fit both directions.
              </div>
            </div>

            <div className="how-step">
              <div className="step-title">3. Submit & Score</div>
              <div className="step-desc">
                Earn +1 per correct word and +0.1 per second remaining.
              </div>
            </div>
          </div>

          <div className="how-note">
            <div className="note-chip">
              Pencil Mode lets you try answers without final submission.
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

export default LandingPage;
