import { useEffect, useMemo, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { navigationItems } from '../../data/navigation';
import { useAuth } from '../../contexts/AuthContext';
import { Button, Icon } from '../ui';
import { formatRole } from '../../lib/format';
import { useToast } from '../../contexts/ToastContext';
import { api } from '../../lib/api';
import type { Appointment, Dentist, MedicalRecord, PaginatedResponse, Payment, Patient, Treatment } from '../../types/api';

type SearchResult =
  | { type: 'patient'; label: string; href: string; meta: string }
  | { type: 'dentist'; label: string; href: string; meta: string }
  | { type: 'appointment'; label: string; href: string; meta: string }
  | { type: 'treatment'; label: string; href: string; meta: string }
  | { type: 'payment'; label: string; href: string; meta: string }
  | { type: 'record'; label: string; href: string; meta: string };

async function searchResources(query: string): Promise<SearchResult[]> {
  const search = query.trim();

  if (search.length < 2) {
    return [];
  }

  const [patients, dentists, appointments, treatments, payments, records] = await Promise.all([
    api.get<PaginatedResponse<Patient>>('/patients', { params: { search, per_page: 5, sort: '-created_at' } }).then((response) => response.data.data),
    api.get<PaginatedResponse<Dentist>>('/dentists', { params: { search, per_page: 5, sort: '-created_at' } }).then((response) => response.data.data),
    api.get<PaginatedResponse<Appointment>>('/appointments', { params: { search, per_page: 5, sort: '-scheduled_at' } }).then((response) => response.data.data),
    api.get<PaginatedResponse<Treatment>>('/treatments', { params: { search, per_page: 5, sort: '-created_at' } }).then((response) => response.data.data),
    api.get<PaginatedResponse<Payment>>('/payments', { params: { search, per_page: 5, sort: '-paid_at' } }).then((response) => response.data.data),
    api.get<PaginatedResponse<MedicalRecord>>('/medical-records', { params: { search, per_page: 5, sort: '-recorded_at' } }).then((response) => response.data.data),
  ]);

  return [
    ...patients.map((item) => ({ type: 'patient' as const, label: item.name, href: `/patients?focus=${item.id}`, meta: item.phone ?? item.email ?? 'Patient record' })),
    ...dentists.map((item) => ({ type: 'dentist' as const, label: item.name, href: `/dentists?focus=${item.id}`, meta: item.specialty })),
    ...appointments.map((item) => ({ type: 'appointment' as const, label: item.reason, href: `/appointments?focus=${item.id}`, meta: item.patient?.name ?? 'Appointment' })),
    ...treatments.map((item) => ({ type: 'treatment' as const, label: item.name, href: `/treatments?focus=${item.id}`, meta: item.patient?.name ?? item.category })),
    ...payments.map((item) => ({ type: 'payment' as const, label: item.reference ?? 'Payment', href: `/payments?focus=${item.id}`, meta: item.patient?.name ?? 'Payment' })),
    ...records.map((item) => ({ type: 'record' as const, label: item.diagnosis, href: `/medical-records?focus=${item.id}`, meta: item.patient?.name ?? 'Record' })),
  ];
}

function GlobalSearchDialog({ open, onClose }: { open: boolean; onClose: () => void }): JSX.Element | null {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) {
      setQuery('');
      setResults([]);
      setLoading(false);
      return;
    }

    let active = true;
    setLoading(query.trim().length >= 2);

    const timeout = window.setTimeout(() => {
      void searchResources(query)
        .then((items) => {
          if (active) {
            setResults(items);
          }
        })
        .catch(() => {
          if (active) {
            setResults([]);
          }
        })
        .finally(() => {
          if (active) {
            setLoading(false);
          }
        });
    }, 300);

    return () => {
      active = false;
      window.clearTimeout(timeout);
    };
  }, [open, query]);

  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-[85] flex items-start justify-center bg-slate-950/70 p-4 backdrop-blur-sm">
      <button className="absolute inset-0 cursor-default" aria-label="Close search" onClick={onClose} />
      <div className="relative z-10 mt-16 w-full max-w-3xl overflow-hidden rounded-[2rem] border border-white/10 bg-[rgba(9,12,21,0.98)] shadow-2xl shadow-black/50">
        <div className="flex items-center gap-3 border-b border-white/8 px-5 py-4">
          <Icon name="search" className="h-5 w-5 text-slate-400" />
          <input
            autoFocus
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search patients, dentists, appointments, treatments, payments, and records"
            className="w-full bg-transparent text-sm text-white outline-none placeholder:text-slate-500"
          />
          <Button variant="ghost" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
        <div className="max-h-[70vh] overflow-y-auto p-5 df-scrollbar">
          {query.trim().length < 2 ? (
            <div className="rounded-3xl border border-dashed border-white/10 bg-white/5 p-6 text-sm text-slate-400">
              Enter at least two characters to search across the clinic database.
            </div>
          ) : loading ? (
            <div className="space-y-3">
              <div className="h-16 animate-pulse rounded-2xl bg-white/5" />
              <div className="h-16 animate-pulse rounded-2xl bg-white/5" />
              <div className="h-16 animate-pulse rounded-2xl bg-white/5" />
            </div>
          ) : results.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-white/10 bg-white/5 p-6 text-sm text-slate-400">
              No records matched this query.
            </div>
          ) : (
            <div className="space-y-3">
              {results.map((item) => (
                <button
                  key={`${item.type}-${item.href}`}
                  className="flex w-full items-center justify-between gap-4 rounded-2xl border border-white/8 bg-white/5 px-4 py-4 text-left transition hover:border-violet-400/30 hover:bg-white/8"
                  onClick={() => {
                    navigate(item.href);
                    onClose();
                  }}
                >
                  <div>
                    <div className="text-sm font-semibold text-white">{item.label}</div>
                    <div className="mt-1 text-xs uppercase tracking-[0.24em] text-slate-500">{item.type}</div>
                  </div>
                  <div className="text-sm text-slate-300">{item.meta}</div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function AppShell(): JSX.Element {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent): void => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setSearchOpen(true);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const visibleItems = useMemo(() => navigationItems.filter((item) => item.roles.includes(user?.role ?? 'staff')), [user?.role]);

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(139,92,246,0.15),_transparent_28%),radial-gradient(circle_at_top_right,_rgba(20,184,166,0.12),_transparent_26%),linear-gradient(180deg,#080913_0%,#090b12_30%,#06070d_100%)] text-slate-100">
      <div className="absolute inset-0 opacity-60 [background-image:linear-gradient(rgba(255,255,255,0.025)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.025)_1px,transparent_1px)] [background-size:100px_100px]" />
      <div className="relative z-10 grid min-h-screen grid-cols-1 lg:grid-cols-[280px_minmax(0,1fr)]">
        <aside className="hidden border-r border-white/8 bg-black/15 px-5 py-6 backdrop-blur-2xl lg:block">
          <div className="flex items-center gap-3 px-2">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[linear-gradient(135deg,#8b5cf6_0%,#14b8a6_100%)] text-lg font-semibold text-white shadow-lg shadow-violet-500/20">D</div>
            <div>
              <p className="text-lg font-semibold tracking-tight text-white">DentalFlow</p>
              <p className="text-xs uppercase tracking-[0.28em] text-slate-400">Clinic operations</p>
            </div>
          </div>

          <nav className="mt-8 space-y-1">
            {visibleItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) => `flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition ${isActive ? 'bg-white/10 text-white shadow-lg shadow-black/10' : 'text-slate-300 hover:bg-white/5 hover:text-white'}`}
              >
                <Icon name={item.icon} className="h-4 w-4" />
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="mt-8 rounded-[1.75rem] border border-white/8 bg-white/5 p-4">
            <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Clinic focus</p>
            <p className="mt-3 text-sm leading-6 text-slate-300">
              Keep the day moving with appointments, clinical records, payments, and schedule visibility in one place.
            </p>
          </div>
        </aside>

        <div className="flex min-w-0 flex-col">
          <header className="sticky top-0 z-30 border-b border-white/8 bg-[rgba(8,10,18,0.72)] backdrop-blur-2xl">
            <div className="flex items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
              <div className="flex items-center gap-3 lg:hidden">
                <Button variant="ghost" size="sm" onClick={() => setMenuOpen((current) => !current)}>
                  <Icon name="menu" className="h-5 w-5" />
                </Button>
                <div>
                  <p className="text-base font-semibold text-white">DentalFlow</p>
                  <p className="text-xs uppercase tracking-[0.25em] text-slate-400">Clinic operations</p>
                </div>
              </div>

              <div className="hidden items-center gap-3 lg:flex">
                <div className="rounded-2xl border border-white/8 bg-white/5 px-4 py-2 text-sm text-slate-300">{formatRole(user?.role ?? 'staff')}</div>
                <div className="rounded-2xl border border-white/8 bg-white/5 px-4 py-2 text-sm text-slate-300">{user?.name}</div>
              </div>

              <div className="flex flex-1 items-center justify-end gap-3">
                <Button variant="secondary" size="sm" onClick={() => setSearchOpen(true)}>
                  <Icon name="search" className="h-4 w-4" />
                  <span className="hidden sm:inline">Search</span>
                  <span className="hidden md:inline text-xs text-slate-400">Ctrl K</span>
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={async () => {
                    await logout();
                    toast.info('Signed out', 'Your session has been cleared.');
                    navigate('/login');
                  }}
                >
                  <Icon name="logout" className="h-4 w-4" />
                  <span className="hidden sm:inline">Logout</span>
                </Button>
                <button className="hidden h-10 w-10 overflow-hidden rounded-full border border-white/10 bg-[linear-gradient(135deg,#8b5cf6_0%,#14b8a6_100%)] text-sm font-semibold text-white lg:inline-flex lg:items-center lg:justify-center">
                  {user?.name?.slice(0, 1)?.toUpperCase() ?? 'D'}
                </button>
              </div>
            </div>

            {menuOpen ? (
              <div className="border-t border-white/8 px-4 py-4 lg:hidden">
                <div className="grid gap-2 sm:grid-cols-2">
                  {visibleItems.map((item) => (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      className={({ isActive }) => `flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition ${isActive ? 'bg-white/10 text-white' : 'bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white'}`}
                    >
                      <Icon name={item.icon} className="h-4 w-4" />
                      {item.label}
                    </NavLink>
                  ))}
                </div>
              </div>
            ) : null}
          </header>

          <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            <Outlet />
          </main>
        </div>
      </div>

      <GlobalSearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
}