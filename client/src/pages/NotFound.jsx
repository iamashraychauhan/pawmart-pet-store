import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="container section empty">
      <span>🐾</span>
      <h1>Page not found</h1>
      <p className="muted">Looks like this page wandered off.</p>
      <Link to="/" className="btn">Go home</Link>
    </div>
  );
}
