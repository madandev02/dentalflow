import { useMemo, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Badge, Button, Card, SelectField, TextField, TextareaField } from '../../components/ui';
import { formatRole } from '../../lib/format';

export function SettingsPage(): JSX.Element {
  const { user } = useAuth();
  const [theme, setTheme] = useState<'emerald' | 'violet' | 'aurora'>('aurora');

  const themeSummary = useMemo(() => ({
    emerald: 'Cool dark theme with emerald and violet accents.',
    violet: 'Deep purple-led theme with softer green support.',
    aurora: 'Balanced flagship palette blending purple, teal, and cyan.',
  }), []);

  return (
    <div className="space-y-6">
      <Card>
        <p className="text-xs uppercase tracking-[0.28em] text-slate-400">Settings</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white">Account, clinic profile, and theme</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400">This screen keeps the portfolio realistic with account context and a visible theme surface, even when some backend settings endpoints are not exposed yet.</p>
      </Card>

      <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <Card>
          <h2 className="text-lg font-semibold text-white">Profile</h2>
          <div className="mt-5 space-y-4 text-sm text-slate-300">
            <div className="rounded-3xl border border-white/8 bg-white/4 px-4 py-4">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Name</p>
              <p className="mt-2 text-slate-100">{user?.name}</p>
            </div>
            <div className="rounded-3xl border border-white/8 bg-white/4 px-4 py-4">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Email</p>
              <p className="mt-2 text-slate-100">{user?.email}</p>
            </div>
            <div className="rounded-3xl border border-white/8 bg-white/4 px-4 py-4">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Role</p>
              <p className="mt-2 text-slate-100">{formatRole(user?.role ?? 'staff')}</p>
            </div>
          </div>
        </Card>

        <Card>
          <h2 className="text-lg font-semibold text-white">Theme</h2>
          <p className="mt-2 text-sm text-slate-400">The default look is dark with a purple-to-green accent path.</p>
          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            {(['emerald', 'violet', 'aurora'] as const).map((variant) => (
              <button key={variant} className={`rounded-3xl border px-4 py-4 text-left transition ${theme === variant ? 'border-emerald-400/30 bg-emerald-400/10' : 'border-white/8 bg-white/4 hover:bg-white/8'}`} onClick={() => setTheme(variant)}>
                <div className="text-sm font-semibold text-white capitalize">{variant}</div>
                <div className="mt-2 text-sm text-slate-400">{themeSummary[variant]}</div>
              </button>
            ))}
          </div>
          <div className="mt-5 rounded-3xl border border-white/8 bg-white/4 px-4 py-4 text-sm text-slate-300">
            Current selection: <span className="text-slate-100">{theme}</span>
          </div>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <h2 className="text-lg font-semibold text-white">Clinic information</h2>
          <div className="mt-5 grid gap-4">
            <TextField label="Clinic name" value="DentalFlow Clinic" readOnly />
            <TextField label="Business email" value="hello@dentalflow.test" readOnly />
            <TextField label="Phone" value="+1 555 0100" readOnly />
            <TextareaField label="Address" value="Main clinic location managed from the backend seed data." readOnly />
          </div>
        </Card>

        <Card>
          <h2 className="text-lg font-semibold text-white">Password and access</h2>
          <p className="mt-2 text-sm text-slate-400">Change-password flows can be extended when the backend exposes a dedicated account endpoint.</p>
          <div className="mt-5 space-y-4">
            <TextField label="Current password" type="password" placeholder="Enter current password" />
            <TextField label="New password" type="password" placeholder="Enter new password" />
            <TextField label="Confirm new password" type="password" placeholder="Confirm password" />
            <Button>Save password</Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
