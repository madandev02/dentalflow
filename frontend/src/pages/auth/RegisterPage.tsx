import { FormEvent, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { AuthLayout } from '../../components/layout/AuthLayout';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { Badge, Button, Card, PasswordField, SelectField, TextField } from '../../components/ui';

export function RegisterPage(): JSX.Element {
  const { status, user, register } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({ name: '', email: '', phone: '', role: 'staff', password: '', password_confirmation: '' });

  if (status === 'authenticated' && user) {
    return <Navigate to="/dashboard" replace />;
  }

  const submit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    setLoading(true);
    setError(null);

    try {
      await register({ ...form, role: form.role as 'admin' | 'staff' | 'dentist' });
      toast.success('Account created', 'Your workspace is ready.');
      navigate('/dashboard', { replace: true });
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Unable to register.');
      toast.error('Registration failed', 'Please check the form and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <Card className="w-full shadow-2xl shadow-black/40">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.28em] text-slate-400">Register</p>
            <h2 className="mt-2 text-2xl font-semibold text-white">Create a clinic account</h2>
          </div>
          <Badge tone="accent">Invite only</Badge>
        </div>

        <form className="mt-8 space-y-4" onSubmit={submit}>
          {error ? <div className="rounded-2xl border border-rose-400/20 bg-rose-400/10 px-4 py-3 text-sm text-rose-100">{error}</div> : null}
          <TextField label="Full name" value={form.name} required onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} />
          <TextField label="Email" type="email" value={form.email} required onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))} />
          <TextField label="Phone" type="tel" value={form.phone} onChange={(event) => setForm((current) => ({ ...current, phone: event.target.value }))} />
          <SelectField label="Role" value={form.role} onChange={(event) => setForm((current) => ({ ...current, role: event.target.value }))}>
            <option value="staff">Receptionist</option>
            <option value="dentist">Dentist</option>
            <option value="admin">Administrator</option>
          </SelectField>
          <PasswordField label="Password" value={form.password} required onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))} />
          <PasswordField label="Confirm password" value={form.password_confirmation} required onChange={(event) => setForm((current) => ({ ...current, password_confirmation: event.target.value }))} />
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'Creating account...' : 'Create account'}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-400">
          Already have access?{' '}
          <Link to="/login" className="font-medium text-violet-300 transition hover:text-violet-200">
            Sign in
          </Link>
        </p>
      </Card>
    </AuthLayout>
  );
}
