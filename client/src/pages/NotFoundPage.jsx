import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export function NotFoundPage() {
  return (
    <section className="not-found container">
      <span className="tag tag-neutral">404 Error</span>
      <h1 style={{ fontSize: 'var(--text-3xl)' }}>Page not found</h1>
      <p className="text-secondary" style={{ maxWidth: '420px' }}>
        The page you are looking for does not exist or has moved to another URL.
      </p>
      <Link to="/" className="btn btn-primary">
        <ArrowLeft size={16} />
        Back to home
      </Link>
    </section>
  );
}
