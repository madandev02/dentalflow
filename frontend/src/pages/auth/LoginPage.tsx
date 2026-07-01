import { FormEvent, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { AuthLayout } from '../../components/layout/AuthLayout';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { Badge, Button, Card, PasswordField, TextField } from '../../components/ui';

export function LoginPage(): JSX.Element {
  const { status, user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({ email: 'admin@dentalflow.test', password: 'Password123!', rememberMe: true });

  if (status === 'authenticated' && user) {
    return <Navigate to="/dashboard" replace />;
  }

  const submit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    setLoading(true);
    setError(null);

    try {
      await login(form);
      toast.success('Welcome back', 'You are now signed in to DentalFlow.');
      const from = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname ?? '/dashboard';
      navigate(from, { replace: true });
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Unable to sign in.');
      toast.error('Login failed', 'Check your credentials and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <Card className="w-full shadow-2xl shadow-black/40">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.28em] text-slate-400">Sign in</p>
            <h2 className="mt-2 text-2xl font-semibold text-white">Welcome to DentalFlow</h2>
          </div>
          <Badge tone="accent">Secure</Badge>
        </div>

        <form className="mt-8 space-y-4" onSubmit={submit}>
          {error ? <div className="rounded-2xl border border-rose-400/20 bg-rose-400/10 px-4 py-3 text-sm text-rose-100">{error}</div> : null}
          <TextField label="Email" type="email" autoComplete="email" value={form.email} required onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))} />
          <PasswordField label="Password" autoComplete="current-password" value={form.password} required onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))} />
          <div className="flex items-center justify-between gap-3">
            <label className="flex items-center gap-2 text-sm text-slate-300">
              <input type="checkbox" checked={form.rememberMe} onChange={(event) => setForm((current) => ({ ...current, rememberMe: event.target.checked }))} />
              Remember me
            </label>
            <Link to="/forgot-password" className="text-sm font-medium text-emerald-300 transition hover:text-emerald-200">
              Forgot password?
            </Link>
          </div>
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign in'}
          </Button>
        </form>

        <div className="mt-6 rounded-3xl border border-white/10 bg-white/5 p-4 text-sm text-slate-300">
          Demo account: <span className="text-slate-100">admin@dentalflow.test</span> / <span className="text-slate-100">Password123!</span>
        </div>

        <p className="mt-6 text-center text-sm text-slate-400">
          Need an account?{' '}
          <Link to="/register" className="font-medium text-violet-300 transition hover:text-violet-200">
            Create one
          </Link>
        </p>
      </Card>
    </AuthLayout>
  );
}
