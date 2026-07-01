import { FormEvent, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AuthLayout } from '../../components/layout/AuthLayout';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { Badge, Button, Card, PasswordField, TextField } from '../../components/ui';

export function ResetPasswordPage(): JSX.Element {
  const [params] = useSearchParams();
  const { resetPassword } = useAuth();
  const toast = useToast();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [form, setForm] = useState({ token: params.get('token') ?? '', email: params.get('email') ?? '', password: '', password_confirmation: '' });

  const submit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      await resetPassword(form);
      setMessage('Password updated successfully. You can sign in again now.');
      toast.success('Password reset', 'You can return to the sign in screen.');
    } catch {
      toast.error('Reset failed', 'The token may have expired.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <Card>
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.28em] text-slate-400">New password</p>
            <h2 className="mt-2 text-2xl font-semibold text-white">Reset your password</h2>
          </div>
          <Badge tone="accent">Token</Badge>
        </div>

        <form className="mt-8 space-y-4" onSubmit={submit}>
          <TextField label="Token" value={form.token} required onChange={(event) => setForm((current) => ({ ...current, token: event.target.value }))} />
          <TextField label="Email" type="email" value={form.email} required onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))} />
          <PasswordField label="New password" value={form.password} required onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))} />
          <PasswordField label="Confirm password" value={form.password_confirmation} required onChange={(event) => setForm((current) => ({ ...current, password_confirmation: event.target.value }))} />
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'Updating...' : 'Update password'}
          </Button>
        </form>

        {message ? <div className="mt-5 rounded-2xl border border-emerald-400/20 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-100">{message}</div> : null}

        <p className="mt-6 text-center text-sm text-slate-400">
          Back to <Link to="/login" className="font-medium text-violet-300 transition hover:text-violet-200">sign in</Link>
        </p>
      </Card>
    </AuthLayout>
  );
}
