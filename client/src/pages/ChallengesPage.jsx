import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Code2, Search, X, Zap } from 'lucide-react';
import { Loader } from '../components/common/Loader.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { challengeService } from '../services/challengeService.js';

function diffBadgeClass(difficulty) {
  if (difficulty === 'easy') return 'tag tag-success';
  if (difficulty === 'medium') return 'tag tag-accent';
  return 'tag tag-danger';
}

export function ChallengesPage() {
  const { isAuthenticated } = useAuth();
  const [challenges, setChallenges] = useState([]);
  const [search, setSearch] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadChallenges = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await challengeService.listChallenges({ search, difficulty, status });
      setChallenges(res.data.challenges);
    } catch (err) {
      setError(err.message || 'Unable to load challenges right now.');
    } finally {
      setLoading(false);
    }
  }, [search, difficulty, status]);

  useEffect(() => {
    const timer = setTimeout(loadChallenges, search ? 250 : 0);
    return () => clearTimeout(timer);
  }, [loadChallenges, search]);

  const hasFilters = Boolean(search || difficulty || status);
  const clearFilters = () => {
    setSearch('');
    setDifficulty('');
    setStatus('');
  };

  return (
    <section className="page-section">
      <div className="container">
        <div className="page-header">
          <div>
            <h1 style={{ fontSize: 'var(--text-3xl)' }}>Coding Challenges</h1>
            <p className="text-secondary" style={{ marginTop: '0.4rem' }}>
              Sharpen your JavaScript skills with instant browser-sandboxed tests and XP rewards.
            </p>
          </div>
          <Link to="/playground" className="btn btn-secondary" id="challenges-playground-link">
            <Code2 size={16} />
            Open Playground
          </Link>
        </div>

        <div className="filter-bar card">
          <div className="search-wrap">
            <Search size={16} className="search-icon" aria-hidden="true" />
            <input
              id="challenges-search-input"
              type="search"
              className="field-input search-input"
              placeholder="Search challenges..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="filter-controls">
            <select
              id="challenges-difficulty-filter"
              className="field-input filter-select"
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              aria-label="Filter by difficulty"
            >
              <option value="">All difficulties</option>
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>

            {isAuthenticated && (
              <select
                id="challenges-status-filter"
                className="field-input filter-select"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                aria-label="Filter by solved status"
              >
                <option value="">All statuses</option>
                <option value="solved">Solved</option>
                <option value="unsolved">Unsolved</option>
              </select>
            )}

            {hasFilters && (
              <button type="button" id="challenges-clear-filters" className="btn btn-ghost" onClick={clearFilters}>
                <X size={15} /> Clear
              </button>
            )}
          </div>
        </div>

        {loading ? (
          <Loader label="Loading challenges..." />
        ) : error ? (
          <div className="card empty-state" role="alert">
            <h3>Could not load challenges</h3>
            <p className="text-secondary">{error}</p>
            <button type="button" className="btn btn-primary" onClick={loadChallenges}>
              Try again
            </button>
          </div>
        ) : challenges.length === 0 ? (
          <div className="card empty-state">
            <h3>No challenges match your filters</h3>
            <p className="text-secondary">Try clearing search or changing the difficulty filter.</p>
            <button type="button" className="btn btn-secondary" onClick={clearFilters}>
              Reset filters
            </button>
          </div>
        ) : (
          <div className="card-grid card-grid-3">
            {challenges.map((ch) => (
              <Link
                key={ch.id}
                to={`/challenges/${ch.slug}`}
                className="card card-interactive course-card"
                id={`challenge-card-${ch.slug}`}
              >
                <div className="course-card-top">
                  <span className={diffBadgeClass(ch.difficulty)}>
                    {ch.difficulty.charAt(0).toUpperCase() + ch.difficulty.slice(1)}
                  </span>
                  {ch.isSolved ? (
                    <span className="tag tag-success">
                      <CheckCircle2 size={12} /> Solved
                    </span>
                  ) : (
                    <span className="tag tag-accent">
                      <Zap size={12} /> +{ch.xpReward} XP
                    </span>
                  )}
                </div>

                <h3 className="course-card-title">{ch.title}</h3>
                <p className="text-secondary course-card-desc">
                  {ch.summary.replace(/`/g, '')}
                </p>

                <div className="course-card-stats">
                  <span className="mono">{ch.language}</span>
                  <span>{ch.testsTotal} test cases</span>
                  {isAuthenticated && ch.attemptsCount > 0 && (
                    <span>{ch.attemptsCount} {ch.attemptsCount === 1 ? 'attempt' : 'attempts'}</span>
                  )}
                </div>

                <div className="course-card-cta">
                  <span>{ch.isSolved ? 'Practice again' : 'Solve challenge'}</span>
                  <ArrowRight size={15} />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
