import { FormEvent, useState } from 'react';
import { Link } from 'react-router-dom';
import { AuthLayout } from '../../components/layout/AuthLayout';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { Badge, Button, Card, TextField } from '../../components/ui';

export function ForgotPasswordPage(): JSX.Element {
  const { forgotPassword } = useAuth();
  const toast = useToast();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const submit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      await forgotPassword(email);
      setMessage('Password reset instructions were sent if the email exists in the system.');
      toast.success('Reset link requested', 'Check the email inbox linked to the account.');
    } catch {
      toast.error('Reset link failed', 'Please try again in a moment.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <Card>
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.28em] text-slate-400">Password recovery</p>
            <h2 className="mt-2 text-2xl font-semibold text-white">Forgot your password?</h2>
          </div>
          <Badge tone="accent">Secure</Badge>
        </div>

        <form className="mt-8 space-y-4" onSubmit={submit}>
          <TextField label="Email" type="email" value={email} required onChange={(event) => setEmail(event.target.value)} />
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'Sending...' : 'Send reset link'}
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
