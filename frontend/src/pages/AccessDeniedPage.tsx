import { Link } from 'react-router-dom';
import { AuthLayout } from '../components/layout/AuthLayout';
import { Button, Card } from '../components/ui';

export function AccessDeniedPage(): JSX.Element {
  return (
    <AuthLayout>
      <Card>
        <p className="text-xs uppercase tracking-[0.28em] text-slate-400">Access denied</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white">You do not have permission to view this page.</h1>
        <p className="mt-4 text-sm leading-6 text-slate-400">The current account does not include the role required for this area of the application.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link to="/dashboard"><Button>Return to dashboard</Button></Link>
          <Link to="/login"><Button variant="secondary">Sign in with another account</Button></Link>
        </div>
      </Card>
    </AuthLayout>
  );
}
