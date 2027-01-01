import { AlertTriangle, CheckCircle2, Terminal, XCircle } from 'lucide-react';

export function TestResultsPanel({ result, running }) {
  if (running) {
    return (
      <div className="results-panel card">
        <p className="text-secondary" style={{ fontSize: 'var(--text-sm)' }}>
          Running tests safely in an isolated Web Worker...
        </p>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="results-panel card">
        <div className="results-empty">
          <Terminal size={18} className="text-muted" />
          <p className="text-muted" style={{ fontSize: 'var(--text-sm)' }}>
            Click <strong>Run tests</strong> (or press <kbd className="kbd">Ctrl</kbd>+<kbd className="kbd">Enter</kbd>) to verify your solution.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="results-panel card" id="challenge-results-panel">
      <div className="results-header">
        <h3>Test results</h3>
        <span className={result.allPassed ? 'tag tag-success' : 'tag tag-danger'}>
          {result.testsPassed}/{result.testsTotal} passed
        </span>
      </div>

      {result.runtimeError && (
        <div className="results-error-box" role="alert">
          <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: '2px' }} />
          <div>
            <strong>{result.timedOut ? 'Execution timed out' : 'Runtime / Syntax error'}</strong>
            <p className="mono" style={{ fontSize: '0.8rem', marginTop: '2px' }}>
              {result.runtimeError}
            </p>
          </div>
        </div>
      )}

      {result.results.length > 0 && (
        <ul className="test-case-list">
          {result.results.map((tc) => (
            <li
              key={tc.index}
              className={`test-case-item${tc.passed ? ' passed' : ' failed'}`}
            >
              <div className="test-case-top">
                <span className="test-case-label">
                  {tc.passed ? (
                    <CheckCircle2 size={15} color="var(--color-success)" />
                  ) : (
                    <XCircle size={15} color="var(--color-danger)" />
                  )}
                  {tc.label}
                </span>
                <span className={tc.passed ? 'tag tag-success' : 'tag tag-danger'}>
                  {tc.passed ? 'Pass' : 'Fail'}
                </span>
              </div>

              {!tc.passed && (
                <div className="test-case-details mono">
                  <div>Expected: <span>{tc.expected}</span></div>
                  {tc.error ? (
                    <div style={{ color: 'var(--color-danger)' }}>Error: {tc.error}</div>
                  ) : (
                    <div>Received: <span>{tc.actual}</span></div>
                  )}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      {result.logs.length > 0 && (
        <div className="console-output-box">
          <p className="console-title">Console output</p>
          <pre>
            <code>{result.logs.join('\n')}</code>
          </pre>
        </div>
      )}
    </div>
  );
}
