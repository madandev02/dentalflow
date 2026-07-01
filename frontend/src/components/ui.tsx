import { useState } from 'react';
import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react';
import { formatStatusLabel } from '../lib/format';

export function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ');
}

const iconPaths: Record<string, string> = {
  dashboard: 'M4 5.5A1.5 1.5 0 0 1 5.5 4h5A1.5 1.5 0 0 1 12 5.5v4A1.5 1.5 0 0 1 10.5 11h-5A1.5 1.5 0 0 1 4 9.5zm8 0A1.5 1.5 0 0 1 13.5 4h5A1.5 1.5 0 0 1 20 5.5v10A1.5 1.5 0 0 1 18.5 17h-5A1.5 1.5 0 0 1 12 15.5zm-8 8A1.5 1.5 0 0 1 5.5 12h9A1.5 1.5 0 0 1 16 13.5v2A1.5 1.5 0 0 1 14.5 17h-9A1.5 1.5 0 0 1 4 15.5z',
  patients: 'M12 12.5a4.25 4.25 0 1 0-4.25-4.25A4.25 4.25 0 0 0 12 12.5Zm0 1.75c-4.06 0-7.5 2.06-7.5 4.6V20h15v-1.15c0-2.54-3.44-4.6-7.5-4.6Z',
  dentists: 'M12 2.75a4.25 4.25 0 0 0-4.25 4.25v1.5A4.25 4.25 0 0 0 12 12.75a4.25 4.25 0 0 0 4.25-4.25V7A4.25 4.25 0 0 0 12 2.75Zm-7.25 15A2.25 2.25 0 0 1 7 15.5h10a2.25 2.25 0 0 1 2.25 2.25V20h-14.5Z',
  appointments: 'M7 2.75A1.25 1.25 0 0 1 8.25 4v1.25h7.5V4a1.25 1.25 0 0 1 2.5 0v1.25H19A2.25 2.25 0 0 1 21.25 7.5v10A2.25 2.25 0 0 1 19 19.75H5A2.25 2.25 0 0 1 2.75 17.5v-10A2.25 2.25 0 0 1 5 5.25h.75V4A1.25 1.25 0 0 1 7 2.75Zm10.75 7.5H6.25v7.5h11.5Z',
  treatments: 'M12 2.75a1.25 1.25 0 0 1 1.1.66l1.8 3.31 3.67.43a1.25 1.25 0 0 1 .7 2.14l-2.67 2.58.63 3.64a1.25 1.25 0 0 1-1.81 1.32L12 15.37l-3.32 1.76a1.25 1.25 0 0 1-1.81-1.32l.63-3.64-2.67-2.58a1.25 1.25 0 0 1 .7-2.14l3.67-.43 1.8-3.31A1.25 1.25 0 0 1 12 2.75Z',
  records: 'M6 3.75A2.25 2.25 0 0 1 8.25 1.5h7.5A2.25 2.25 0 0 1 18 3.75v16.5l-6-2-6 2Z',
  payments: 'M5.5 5.75A2.25 2.25 0 0 1 7.75 3.5h8.5a2.25 2.25 0 0 1 2.25 2.25v11a2.25 2.25 0 0 1-2.25 2.25h-8.5a2.25 2.25 0 0 1-2.25-2.25zm2 1.5h8v-1h-8zm0 4h8v-1h-8zm0 4h5v-1h-5z',
  reports: 'M4.5 4A1.5 1.5 0 0 0 3 5.5v13A1.5 1.5 0 0 0 4.5 20h15a1.5 1.5 0 0 0 1.5-1.5v-13A1.5 1.5 0 0 0 19.5 4zm2 10.5v2h2v-2zm4-4v6h2v-6zm4-3v9h2v-9z',
  notifications: 'M12 20a2.25 2.25 0 0 0 2.17-1.63h-4.34A2.25 2.25 0 0 0 12 20Zm7-4H5.5l1.1-1.48A4.75 4.75 0 0 0 7.5 11.3V9.5a4.5 4.5 0 0 1 9 0v1.8a4.75 4.75 0 0 0 .9 2.72Z',
  settings: 'M11.3 2.86a1.25 1.25 0 0 1 1.4 0l1.1.73 1.43-.13a1.25 1.25 0 0 1 1.33.86l.45 1.36 1.18.82a1.25 1.25 0 0 1 .48 1.5l-.48 1.32.48 1.32a1.25 1.25 0 0 1-.48 1.5l-1.18.82-.45 1.36a1.25 1.25 0 0 1-1.33.86l-1.43-.13-1.1.73a1.25 1.25 0 0 1-1.4 0l-1.1-.73-1.43.13a1.25 1.25 0 0 1-1.33-.86l-.45-1.36-1.18-.82a1.25 1.25 0 0 1-.48-1.5l.48-1.32-.48-1.32a1.25 1.25 0 0 1 .48-1.5l1.18-.82.45-1.36a1.25 1.25 0 0 1 1.33-.86l1.43.13 1.1-.73ZM12 9.25a2.75 2.75 0 1 0 0 5.5 2.75 2.75 0 0 0 0-5.5Z',
  search: 'M10.75 4a6.75 6.75 0 1 0 4.24 12l4.5 4.5 1.77-1.77-4.5-4.5A6.75 6.75 0 0 0 10.75 4Z',
  plus: 'M11 5h2v6h6v2h-6v6h-2v-6H5v-2h6z',
  close: 'M6.22 5.22 5.22 6.22 10 11l-4.78 4.78 1 1L11 12l4.78 4.78 1-1L12 11l4.78-4.78-1-1L11 10Z',
  eye: 'M12 5c5.52 0 10.1 3.59 11.5 8-1.4 4.41-5.98 8-11.5 8S1.9 17.41.5 13C1.9 8.59 6.48 5 12 5Zm0 2C7.94 7 4.46 9.54 3.34 13c1.12 3.46 4.6 6 8.66 6s7.54-2.54 8.66-6C19.54 9.54 16.06 7 12 7Zm0 2.5A3.5 3.5 0 1 1 12 16a3.5 3.5 0 0 1 0-7Zm0 2A1.5 1.5 0 1 0 12 14a1.5 1.5 0 0 0 0-3.5Z',
  'eye-off': 'M2.1 3.51 3.51 2.1 21.9 20.49l-1.41 1.41-3.15-3.15A11.88 11.88 0 0 1 12 21C6.48 21 1.9 17.41.5 12.75c.74-2.46 2.15-4.56 4.02-6.08ZM6.3 7.72A8.94 8.94 0 0 0 3.35 12.75C4.47 16.46 7.95 19 12 19c1.22 0 2.39-.22 3.46-.62l-1.74-1.74A3.5 3.5 0 0 1 9.36 9.98ZM12 7c1.24 0 2.42.25 3.49.7l-1.57 1.57A3.5 3.5 0 0 0 10.13 13.06L8.56 11.5A5.49 5.49 0 0 1 12 7Zm0-2c5.52 0 10.1 3.59 11.5 8-.42 1.33-1.06 2.57-1.87 3.66l-1.46-1.46c.48-.64.89-1.34 1.21-2.12C19.54 9.54 16.06 7 12 7c-.83 0-1.63.1-2.39.28L7.8 5.46C9.1 5.15 10.52 5 12 5Z',
  check: 'M8.75 15.5 4.5 11.25l1.77-1.77 2.48 2.47 6.98-6.98 1.77 1.77z',
  alert: 'M12 3.5 2.75 19h18.5Zm0 5v4.5m0 3.75v1',
  spark: 'M11 2.5 12.55 8l5.95 1.55-5.95 1.55L11 16.6l-1.55-5.5-5.95-1.55L9.45 8z',
  menu: 'M4 6h16v2H4zm0 5h16v2H4zm0 5h16v2H4z',
  calendar: 'M7 2.75A1.25 1.25 0 0 1 8.25 4v1.25h7.5V4a1.25 1.25 0 0 1 2.5 0v1.25H19A2.25 2.25 0 0 1 21.25 7.5v10A2.25 2.25 0 0 1 19 19.75H5A2.25 2.25 0 0 1 2.75 17.5v-10A2.25 2.25 0 0 1 5 5.25h.75V4A1.25 1.25 0 0 1 7 2.75Zm11.5 6.5H5.5v8h13Z',
  'calendar-plus': 'M7 2.75A1.25 1.25 0 0 1 8.25 4v1.25h7.5V4a1.25 1.25 0 0 1 2.5 0v1.25H19A2.25 2.25 0 0 1 21.25 7.5v10A2.25 2.25 0 0 1 19 19.75H5A2.25 2.25 0 0 1 2.75 17.5v-10A2.25 2.25 0 0 1 5 5.25h.75V4A1.25 1.25 0 0 1 7 2.75Zm4.25 6.5h1.5v2.5h2.5v1.5h-2.5v2.5h-1.5v-2.5h-2.5v-1.5h2.5z',
  'user-plus': 'M12 12.5a4.25 4.25 0 1 0-4.25-4.25A4.25 4.25 0 0 0 12 12.5Zm0 1.75c-4.06 0-7.5 2.06-7.5 4.6V20h12.5v-1.15c0-1.52.85-2.84 2.14-3.86A8.28 8.28 0 0 0 12 14.25Zm7.75-2.25h-2V10h-1.5v2h-2v1.5h2v2h1.5v-2h2z',
  receipt: 'M6 3.75A1.25 1.25 0 0 1 7.25 2.5h9.5A1.25 1.25 0 0 1 18 3.75v15.5l-2.5-1.5-2.5 1.5-2.5-1.5-2.5 1.5Z',
  chart: 'M4.5 4A1.5 1.5 0 0 0 3 5.5v13A1.5 1.5 0 0 0 4.5 20h15a1.5 1.5 0 0 0 1.5-1.5v-13A1.5 1.5 0 0 0 19.5 4zM7 15v-3h2v3zm4 0V8h2v7zm4 0v-5h2v5z',
  logout: 'M10.5 3.5h-4A2.25 2.25 0 0 0 4.25 5.75v12.5A2.25 2.25 0 0 0 6.5 20.5h4a1 1 0 0 0 0-2h-4a.25.25 0 0 1-.25-.25V5.75c0-.14.11-.25.25-.25h4a1 1 0 0 0 0-2Zm4.45 4.47a1 1 0 0 0-1.4 1.42l1.29 1.27H8.5a1 1 0 0 0 0 2h6.34l-1.29 1.27a1 1 0 0 0 1.4 1.42l3.02-2.98a1.75 1.75 0 0 0 0-2.44Z',
  sun: 'M12 5.5a6.5 6.5 0 1 0 6.5 6.5A6.51 6.51 0 0 0 12 5.5Zm0-3a1 1 0 0 1 1 1V4a1 1 0 0 1-2 0V3.5a1 1 0 0 1 1-1Zm0 16a1 1 0 0 1 1 1v.5a1 1 0 0 1-2 0v-.5a1 1 0 0 1 1-1Zm8-8a1 1 0 0 1 1 1v.5a1 1 0 0 1-2 0V12a1 1 0 0 1 1-1ZM3.5 12a1 1 0 0 1 1-1H5a1 1 0 0 1 0 2h-.5a1 1 0 0 1-1-1Zm14.14-6.64a1 1 0 0 1 1.41 0l.35.35a1 1 0 0 1-1.41 1.41l-.35-.35a1 1 0 0 1 0-1.41Zm-12.73 0a1 1 0 0 1 1.41 0l.35.35a1 1 0 1 1-1.41 1.41l-.35-.35a1 1 0 0 1 0-1.41Zm12.73 12.73a1 1 0 0 1 1.41 0l.35.35a1 1 0 0 1-1.41 1.41l-.35-.35a1 1 0 0 1 0-1.41Zm-12.73 0a1 1 0 0 1 1.41 0l.35.35a1 1 0 1 1-1.41 1.41l-.35-.35a1 1 0 0 1 0-1.41Z',
  moon: 'M14.5 3.25a.75.75 0 0 1 .15 1.48 7.25 7.25 0 1 0 6.57 10.01.75.75 0 0 1 1.43.47A8.75 8.75 0 1 1 14.35 3.31a.75.75 0 0 1 .15-.06Z',
};

interface IconProps {
  name: string;
  className?: string;
}

export function Icon({ name, className }: IconProps): JSX.Element {
  const path = iconPaths[name] ?? iconPaths.spark;

  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d={path} />
    </svg>
  );
}

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: 'sm' | 'md' | 'lg';
  leadingIcon?: string;
}

export function Button({ variant = 'primary', size = 'md', leadingIcon, className, children, ...props }: ButtonProps): JSX.Element {
  return (
    <button
      className={cx(
        'inline-flex items-center justify-center gap-2 rounded-2xl font-medium transition focus:outline-none focus:ring-2 focus:ring-emerald-400/60 disabled:cursor-not-allowed disabled:opacity-60',
        size === 'sm' && 'px-3 py-2 text-sm',
        size === 'md' && 'px-4 py-3 text-sm',
        size === 'lg' && 'px-5 py-3.5 text-base',
        variant === 'primary' && 'bg-[linear-gradient(135deg,#8b5cf6_0%,#14b8a6_100%)] text-white shadow-lg shadow-emerald-500/20 hover:brightness-110',
        variant === 'secondary' && 'border border-white/10 bg-white/5 text-slate-100 hover:bg-white/10',
        variant === 'ghost' && 'bg-transparent text-slate-200 hover:bg-white/8',
        variant === 'danger' && 'bg-rose-500/15 text-rose-100 hover:bg-rose-500/25',
        className,
      )}
      {...props}
    >
      {leadingIcon ? <Icon name={leadingIcon} className="h-4 w-4" /> : null}
      {children}
    </button>
  );
}

interface CardProps {
  children: ReactNode;
  className?: string;
}

export function Card({ children, className }: CardProps): JSX.Element {
  return <div className={cx('df-card', className)}>{children}</div>;
}

interface BadgeProps {
  tone?: 'neutral' | 'success' | 'warning' | 'danger' | 'info' | 'accent';
  children: ReactNode;
  className?: string;
}

export function Badge({ tone = 'neutral', children, className }: BadgeProps): JSX.Element {
  return (
    <span
      className={cx(
        'inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold uppercase tracking-[0.2em]',
        tone === 'neutral' && 'border-white/10 bg-white/5 text-slate-200',
        tone === 'success' && 'border-emerald-400/20 bg-emerald-400/10 text-emerald-100',
        tone === 'warning' && 'border-amber-400/20 bg-amber-400/10 text-amber-100',
        tone === 'danger' && 'border-rose-400/20 bg-rose-400/10 text-rose-100',
        tone === 'info' && 'border-cyan-400/20 bg-cyan-400/10 text-cyan-100',
        tone === 'accent' && 'border-violet-400/20 bg-violet-400/10 text-violet-100',
        className,
      )}
    >
      {formatStatusLabel(String(children))}
    </span>
  );
}

interface FieldShellProps {
  label: string;
  error?: string;
  helperText?: string;
  required?: boolean;
  children: ReactNode;
}

export function FieldShell({ label, error, helperText, required, children }: FieldShellProps): JSX.Element {
  return (
    <label className="block">
      <div className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-200">
        <span>{label}</span>
        {required ? <span className="text-rose-300">*</span> : null}
      </div>
      {children}
      {helperText ? <p className="mt-2 text-xs text-slate-400">{helperText}</p> : null}
      {error ? <p className="mt-2 text-xs text-rose-300">{error}</p> : null}
    </label>
  );
}

export function TextField(props: InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string; helperText?: string; required?: boolean }): JSX.Element {
  const { label, error, helperText, required, className, ...rest } = props;

  return (
    <FieldShell label={label} error={error} helperText={helperText} required={required}>
      <input className={cx('df-input', className)} {...rest} />
    </FieldShell>
  );
}

interface PasswordFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  helperText?: string;
  required?: boolean;
}

export function PasswordField(props: PasswordFieldProps): JSX.Element {
  const { label, error, helperText, required, className, ...rest } = props;
  const [visible, setVisible] = useState(false);

  return (
    <FieldShell label={label} error={error} helperText={helperText} required={required}>
      <div className="relative">
        <input className={cx('df-input pr-12', className)} type={visible ? 'text' : 'password'} {...rest} />
        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          aria-label={visible ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
          className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-slate-400 transition hover:text-white"
        >
          <Icon name={visible ? 'eye-off' : 'eye'} className="h-4 w-4" />
        </button>
      </div>
    </FieldShell>
  );
}

export function SelectField(props: SelectHTMLAttributes<HTMLSelectElement> & { label: string; error?: string; helperText?: string; required?: boolean }): JSX.Element {
  const { label, error, helperText, required, className, children, ...rest } = props;

  return (
    <FieldShell label={label} error={error} helperText={helperText} required={required}>
      <select className={cx('df-input', className)} {...rest}>
        {children}
      </select>
    </FieldShell>
  );
}

export function TextareaField(props: TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string; error?: string; helperText?: string; required?: boolean }): JSX.Element {
  const { label, error, helperText, required, className, ...rest } = props;

  return (
    <FieldShell label={label} error={error} helperText={helperText} required={required}>
      <textarea className={cx('df-input min-h-28', className)} {...rest} />
    </FieldShell>
  );
}

interface SwitchFieldProps {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  helperText?: string;
}

export function SwitchField({ label, checked, onChange, helperText }: SwitchFieldProps): JSX.Element {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between rounded-2xl border border-white/8 bg-white/4 px-4 py-3 text-left transition hover:bg-white/7"
    >
      <div>
        <div className="text-sm font-medium text-slate-100">{label}</div>
        {helperText ? <div className="mt-1 text-xs text-slate-400">{helperText}</div> : null}
      </div>
      <span className={cx('flex h-7 w-12 items-center rounded-full border p-1 transition', checked ? 'border-emerald-400/30 bg-emerald-400/15' : 'border-white/10 bg-white/5')}>
        <span className={cx('h-5 w-5 rounded-full transition', checked ? 'translate-x-5 bg-emerald-300' : 'translate-x-0 bg-slate-400')} />
      </span>
    </button>
  );
}

interface ModalProps {
  open: boolean;
  title: string;
  description?: string;
  children: ReactNode;
  actions?: ReactNode;
  onClose: () => void;
}

export function Modal({ open, title, description, children, actions, onClose }: ModalProps): JSX.Element | null {
  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center bg-slate-950/80 p-4 backdrop-blur-sm md:items-center">
      <button className="absolute inset-0 cursor-default" aria-label="Close modal" onClick={onClose} />
      <div className="relative z-10 w-full max-w-4xl overflow-hidden rounded-[2rem] border border-white/10 bg-[rgba(10,14,24,0.96)] shadow-2xl shadow-black/50">
        <div className="border-b border-white/8 px-6 py-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold text-white">{title}</h2>
              {description ? <p className="mt-1 text-sm text-slate-400">{description}</p> : null}
            </div>
            <Button variant="ghost" size="sm" onClick={onClose}>
              <Icon name="close" className="h-4 w-4" />
            </Button>
          </div>
        </div>
        <div className="max-h-[calc(100vh-10rem)] overflow-y-auto px-6 py-6 df-scrollbar">{children}</div>
        {actions ? <div className="flex flex-wrap items-center justify-end gap-3 border-t border-white/8 px-6 py-5">{actions}</div> : null}
      </div>
    </div>
  );
}

interface EmptyStateProps {
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({ title, description, action }: EmptyStateProps): JSX.Element {
  return (
    <div className="df-empty-state">
      <div className="mb-4 inline-flex rounded-3xl border border-white/10 bg-white/5 p-4 text-slate-100">
        <Icon name="spark" className="h-7 w-7" />
      </div>
      <h3 className="text-lg font-semibold text-white">{title}</h3>
      <p className="mt-2 max-w-xl text-sm text-slate-400">{description}</p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}

interface SkeletonProps {
  className?: string;
}

export function SkeletonBlock({ className }: SkeletonProps): JSX.Element {
  return <div className={cx('animate-pulse rounded-2xl bg-white/5', className)} />;
}

interface StatCardProps {
  label: string;
  value: string | number;
  icon: string;
  tone?: 'emerald' | 'violet' | 'cyan' | 'amber' | 'rose';
  change?: string;
}

export function StatCard({ label, value, icon, tone = 'violet', change }: StatCardProps): JSX.Element {
  return (
    <Card className="relative overflow-hidden">
      <div className={cx('absolute inset-x-0 top-0 h-1', tone === 'emerald' && 'bg-emerald-400', tone === 'violet' && 'bg-violet-400', tone === 'cyan' && 'bg-cyan-400', tone === 'amber' && 'bg-amber-400', tone === 'rose' && 'bg-rose-400')} />
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-slate-400">{label}</p>
          <p className="mt-3 text-3xl font-semibold tracking-tight text-white">{value}</p>
          {change ? <p className="mt-2 text-sm text-slate-400">{change}</p> : null}
        </div>
        <div className={cx('rounded-2xl border p-3', tone === 'emerald' && 'border-emerald-400/20 bg-emerald-400/10 text-emerald-100', tone === 'violet' && 'border-violet-400/20 bg-violet-400/10 text-violet-100', tone === 'cyan' && 'border-cyan-400/20 bg-cyan-400/10 text-cyan-100', tone === 'amber' && 'border-amber-400/20 bg-amber-400/10 text-amber-100', tone === 'rose' && 'border-rose-400/20 bg-rose-400/10 text-rose-100')}>
          <Icon name={icon} className="h-5 w-5" />
        </div>
      </div>
    </Card>
  );
}

interface ProgressBarProps {
  label: string;
  value: number;
  max: number;
}

export function ProgressBar({ label, value, max }: ProgressBarProps): JSX.Element {
  const percentage = max <= 0 ? 0 : Math.min(100, Math.round((value / max) * 100));

  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-4 text-sm text-slate-300">
        <span>{formatStatusLabel(label)}</span>
        <span>{percentage}%</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-white/5">
        <div className="h-full rounded-full bg-[linear-gradient(135deg,#8b5cf6_0%,#14b8a6_100%)]" style={{ width: `${percentage}%` }} />
      </div>
    </div>
  );
}