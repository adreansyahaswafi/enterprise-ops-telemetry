import { Link } from 'react-router';

export function ForbiddenPage() {
  return (
    <section className="space-y-2">
      <h1 className="text-xl font-semibold">Access denied</h1>
      <p className="text-sm text-ink-muted">Your role does not allow you to open this page.</p>
      <Link to="/" className="text-sm font-medium text-primary underline">
        Back to dashboard
      </Link>
    </section>
  );
}
