import { Link } from 'react-router-dom';
import { Button, Card } from '../components/ui';

export function NotFoundPage(): JSX.Element {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <Card className="max-w-xl text-center">
        <p className="text-xs uppercase tracking-[0.28em] text-slate-400">404</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white">Page not found</h1>
        <p className="mt-4 text-sm leading-6 text-slate-400">The requested route does not exist. Return to a valid module to continue.</p>
        <div className="mt-6 flex justify-center">
          <Link to="/dashboard"><Button>Go back to dashboard</Button></Link>
        </div>
      </Card>
    </div>
  );
}
