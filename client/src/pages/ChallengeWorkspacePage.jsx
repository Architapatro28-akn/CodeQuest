import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  History,
  Lightbulb,
  Play,
  RotateCcw,
  Send,
  Zap,
} from 'lucide-react';
import { CodeEditor } from '../components/challenges/CodeEditor.jsx';
import { TestResultsPanel } from '../components/challenges/TestResultsPanel.jsx';
import { Loader } from '../components/common/Loader.jsx';
import { MarkdownViewer } from '../components/courses/MarkdownViewer.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { challengeService } from '../services/challengeService.js';
import { runJsChallengeTests } from '../utils/jsSandbox.js';

export function ChallengeWorkspacePage() {
  const { idOrSlug } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, refreshUser } = useAuth();
  const { showToast } = useToast();

  const [challenge, setChallenge] = useState(null);
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const loadChallenge = useCallback(async () => {
    setLoading(true);
    setError('');
    setResult(null);
    setShowHint(false);
    try {
      const res = await challengeService.getChallenge(idOrSlug);
      setChallenge(res.data.challenge);
      setCode(res.data.challenge.starterCode);
    } catch (err) {
      setError(err.message || 'Challenge not found.');
    } finally {
      setLoading(false);
    }
  }, [idOrSlug]);

  useEffect(() => {
    loadChallenge();
  }, [loadChallenge]);

  const handleRun = async () => {
    if (!challenge || running) return;
    setRunning(true);
    const execResult = await runJsChallengeTests(code, challenge.testCases, 2000);
    setResult(execResult);
    setRunning(false);
    return execResult;
  };

  const handleSubmit = async () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: { pathname: `/challenges/${idOrSlug}` } } });
      return;
    }

    setSubmitting(true);
    try {
      const execResult = await handleRun();
      if (!execResult) return;

      const res = await challengeService.submitChallenge(challenge.id, {
        submittedCode: code,
        testsPassed: execResult.testsPassed,
      });

      const data = res.data;
      if (data.status === 'passed' && !data.alreadySolved) {
        await refreshUser();
        showToast(`Challenge solved! +${data.xpAwarded} XP earned.`, 'success');
      } else if (data.status === 'passed') {
        showToast('All tests passed! Submission saved.', 'info');
      } else {
        showToast(`${data.testsPassed}/${data.testsTotal} tests passed — keep trying!`, 'info');
      }

      // Refresh submissions history & solved badge
      const detail = await challengeService.getChallenge(challenge.slug);
      setChallenge(detail.data.challenge);
    } catch (err) {
      showToast(err.message || 'Could not submit your solution.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    if (!challenge) return;
    setCode(challenge.starterCode);
    setResult(null);
  };

  if (loading) return <Loader label="Loading challenge workspace..." />;

  if (error || !challenge) {
    return (
      <section className="page-section container">
        <div className="card empty-state">
          <h2>Challenge unavailable</h2>
          <p className="text-secondary">{error || 'Challenge not found.'}</p>
          <Link to="/challenges" className="btn btn-primary">
            <ArrowLeft size={16} /> Back to challenges
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="page-section" style={{ paddingTop: 'var(--space-6)' }}>
      <div className="container workspace-container">
        <div className="workspace-topbar">
          <Link to="/challenges" className="back-link" style={{ marginBottom: 0 }}>
            <ArrowLeft size={15} /> All challenges
          </Link>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <span className={challenge.difficulty === 'easy' ? 'tag tag-success' : challenge.difficulty === 'medium' ? 'tag tag-accent' : 'tag tag-danger'}>
              {challenge.difficulty.charAt(0).toUpperCase() + challenge.difficulty.slice(1)}
            </span>
            <span className="tag tag-accent">
              <Zap size={12} /> +{challenge.xpReward} XP
            </span>
            {challenge.isSolved && (
              <span className="tag tag-success" id="challenge-solved-badge">
                <CheckCircle2 size={12} /> Solved
              </span>
            )}
          </div>
        </div>

        <div className="workspace-grid">
          <div className="workspace-left card">
            <h1 style={{ fontSize: 'var(--text-2xl)', marginBottom: 'var(--space-4)' }}>
              {challenge.title}
            </h1>

            <MarkdownViewer content={challenge.descriptionMd} />

            <div className="workspace-cases">
              <h3>Sample test cases</h3>
              <ul>
                {challenge.testCases.map((tc, idx) => (
                  <li key={idx} className="mono">
                    {tc.label || `solve(${JSON.stringify(tc.input)}) => ${JSON.stringify(tc.expected)}`}
                  </li>
                ))}
              </ul>
            </div>

            {challenge.hint && (
              <div className="hint-section">
                <button
                  type="button"
                  id="challenge-hint-toggle"
                  className="btn btn-secondary"
                  onClick={() => setShowHint((prev) => !prev)}
                >
                  <Lightbulb size={15} />
                  {showHint ? 'Hide hint' : 'Show hint'}
                </button>
                {showHint && (
                  <div className="hint-box" id="challenge-hint-box">
                    <MarkdownViewer content={challenge.hint} />
                  </div>
                )}
              </div>
            )}

            {isAuthenticated && challenge.submissions.length > 0 && (
              <div className="submission-history">
                <h3 style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <History size={16} /> Recent submissions
                </h3>
                <ul>
                  {challenge.submissions.slice(0, 5).map((sub) => (
                    <li key={sub.id} className="submission-row">
                      <span className={sub.status === 'passed' ? 'tag tag-success' : 'tag tag-danger'}>
                        {sub.status}
                      </span>
                      <span className="text-secondary">
                        {sub.testsPassed}/{sub.testsTotal} passed
                      </span>
                      <span className="text-muted">
                        {new Date(sub.submittedAt).toLocaleString()}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="workspace-right">
            <div className="editor-card">
              <div className="editor-toolbar">
                <span className="mono" style={{ fontSize: 'var(--text-xs)', color: 'hsl(215, 16%, 72%)' }}>
                  solution.js
                </span>
                <div className="editor-toolbar-actions">
                  <button
                    type="button"
                    id="challenge-reset-btn"
                    className="copy-btn"
                    onClick={handleReset}
                  >
                    <RotateCcw size={13} /> Reset
                  </button>
                  <button
                    type="button"
                    id="challenge-run-btn"
                    className="btn-editor-run"
                    onClick={handleRun}
                    disabled={running || submitting}
                  >
                    <Play size={13} /> {running ? 'Running...' : 'Run tests'}
                  </button>
                  <button
                    type="button"
                    id="challenge-submit-btn"
                    className="btn-editor-submit"
                    onClick={handleSubmit}
                    disabled={running || submitting}
                  >
                    <Send size={13} /> {submitting ? 'Saving...' : isAuthenticated ? 'Submit' : 'Sign in to submit'}
                  </button>
                </div>
              </div>

              <CodeEditor
                id="challenge-code-editor"
                value={code}
                onChange={setCode}
                onRun={handleRun}
                label="JavaScript challenge editor"
                minHeight="320px"
              />
            </div>

            <TestResultsPanel result={result} running={running} />
          </div>
        </div>
      </div>
    </section>
  );
}
