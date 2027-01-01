import { Link } from 'react-router-dom';
import { Terminal } from 'lucide-react';

export function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div className="footer-meta">
          <Link to="/" className="brand" style={{ fontSize: '1rem' }}>
            <span className="brand-mark" style={{ width: 28, height: 28 }} aria-hidden="true">
              <Terminal size={15} strokeWidth={2.5} />
            </span>
            <span>CodeQuest</span>
          </Link>
          <p>Learn. Play. Code. Level Up! · Final-Year BSc Computer Science Project.</p>
        </div>

        <nav className="footer-links" aria-label="Footer navigation">
          <Link to="/">Home</Link>
          <Link to="/courses">Courses</Link>
          <Link to="/challenges">Challenges</Link>
          <Link to="/playground">Playground</Link>
          <Link to="/login">Sign in</Link>
        </nav>
      </div>
    </footer>
  );
}
