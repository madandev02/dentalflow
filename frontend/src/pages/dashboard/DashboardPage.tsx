import { useEffect, useMemo, useState } from 'react';
import { api } from '../../lib/api';
import type { DashboardSummary, ReportsOverview } from '../../types/api';
import { Button, Card, EmptyState, Icon, SkeletonBlock, StatCard, Badge } from '../../components/ui';
import { formatCurrency, formatDateTime, formatRelativeDate } from '../../lib/format';
import { MiniBarChart, MiniLineChart } from '../../components/charts';
import { quickActions } from '../../data/navigation';
import { Link } from 'react-router-dom';

interface NotificationItem {
  id: string;
  type: string;
  level: string;
  title: string;
  message: string;
  created_at: string;
}

export function DashboardPage(): JSX.Element {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [reports, setReports] = useState<ReportsOverview | null>(null);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async (): Promise<void> => {
    setLoading(true);
    setError(null);

    try {
      const [dashboardResponse, reportsResponse, notificationsResponse] = await Promise.all([
        api.get<DashboardSummary>('/dashboard'),
        api.get<ReportsOverview>('/reports/overview'),
        api.get<{ data: NotificationItem[] }>('/notifications'),
      ]);

      setSummary(dashboardResponse.data);
      setReports(reportsResponse.data);
      setNotifications(notificationsResponse.data.data ?? []);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Unable to load the dashboard.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const activityLog = useMemo(() => {
    if (!summary) return [];

    return [
      ...summary.recent_appointments.slice(0, 4).map((item) => ({ label: 'Appointment update', description: `${item.patient?.name ?? 'Patient'} • ${item.status}`, at: item.scheduled_at })),
      ...summary.recent_treatments.slice(0, 4).map((item) => ({ label: 'Treatment status', description: `${item.name} • ${item.status}`, at: item.completed_at ?? item.starts_at })),
      ...summary.recent_payments.slice(0, 4).map((item) => ({ label: 'Payment event', description: `${item.patient?.name ?? 'Patient'} • ${formatCurrency(item.amount)}`, at: item.paid_at })),
    ]
      .filter((item): item is { label: string; description: string; at: string } => Boolean(item.at))
      .slice(0, 8)
      .sort((left, right) => new Date(right.at).getTime() - new Date(left.at).getTime());
  }, [summary]);

  const appointmentTrend = reports?.appointments_by_month.map((item) => ({ label: item.month.slice(5), value: Number(item.total) })) ?? [];
  const revenueTrend = reports?.payments_by_month.map((item) => ({ label: item.month.slice(5), value: Number(item.total) })) ?? [];

  return (
    <div className="space-y-6">
      <Card className="relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(20,184,166,0.16),_transparent_30%),radial-gradient(circle_at_bottom_left,_rgba(139,92,246,0.2),_transparent_32%)]" />
        <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.28em] text-slate-400">Dashboard</p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white">Clinic operations at a glance</h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400">Every figure on this screen comes from PostgreSQL. Use it to monitor the day, evaluate staff flow, and review clinical activity.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button variant="secondary" onClick={() => void load()} leadingIcon="spark">Refresh data</Button>
            <Link to="/patients">
              <Button>Open patients</Button>
            </Link>
          </div>
        </div>
      </Card>

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, index) => <SkeletonBlock key={index} className="h-36" />)}
        </div>
      ) : error ? (
        <Card>
          <EmptyState title="Dashboard unavailable" description={error} action={<Button onClick={() => void load()}>Retry</Button>} />
        </Card>
      ) : summary ? (
        <>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {summary.stats.map((stat: DashboardSummary['stats'][number], index: number) => (
              <StatCard
                key={stat.label}
                label={stat.label}
                value={stat.value}
                icon={index % 2 === 0 ? 'chart' : 'calendar'}
                tone={index % 4 === 0 ? 'violet' : index % 4 === 1 ? 'emerald' : index % 4 === 2 ? 'cyan' : 'amber'}
              />
            ))}
          </div>

          <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
            <MiniBarChart values={appointmentTrend} />
            <MiniLineChart values={revenueTrend} />
          </div>

          <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
            <Card>
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-lg font-semibold text-white">Today&apos;s schedule</h2>
                  <p className="mt-1 text-sm text-slate-400">The day starts here.</p>
                </div>
                <Badge tone="accent">{summary.today_schedule.length} items</Badge>
              </div>
              <div className="mt-5 space-y-3">
                {summary.today_schedule.length === 0 ? (
                  <EmptyState title="No appointments today" description="The calendar is clear for now. Use the quick actions to add the next visit." />
                ) : (
                  summary.today_schedule.map((item) => (
                    <div key={item.id} className="rounded-3xl border border-white/8 bg-white/4 px-4 py-4">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <p className="text-sm font-semibold text-white">{item.patient?.name ?? 'Patient'}</p>
                          <p className="mt-1 text-sm text-slate-400">{item.reason}</p>
                        </div>
                        <Badge tone={item.status === 'completed' ? 'success' : item.status === 'cancelled' ? 'danger' : 'warning'}>{item.status}</Badge>
                      </div>
                      <div className="mt-3 text-xs uppercase tracking-[0.24em] text-slate-500">{formatDateTime(item.scheduled_at)}</div>
                    </div>
                  ))
                )}
              </div>
            </Card>

            <Card>
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-lg font-semibold text-white">Quick actions</h2>
                  <p className="mt-1 text-sm text-slate-400">Common workflows in one tap.</p>
                </div>
                <Icon name="spark" className="h-5 w-5 text-emerald-300" />
              </div>
              <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                {quickActions.map((action) => (
                  <Link key={action.path} to={action.path} className="group rounded-3xl border border-white/8 bg-white/5 px-4 py-4 transition hover:border-violet-400/30 hover:bg-white/8">
                    <div className="flex items-center gap-3">
                      <span className="rounded-2xl border border-white/8 bg-black/10 p-3 text-slate-100">
                        <Icon name={action.icon} className="h-5 w-5" />
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-white">{action.label}</p>
                        <p className="mt-1 text-xs uppercase tracking-[0.22em] text-slate-500">Open workflow</p>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </Card>
          </div>

          <div className="grid gap-6 xl:grid-cols-[1fr_1fr]">
            <Card>
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-lg font-semibold text-white">Recent activity</h2>
                  <p className="mt-1 text-sm text-slate-400">Audit-style history from live records.</p>
                </div>
                <Badge tone="accent">Live</Badge>
              </div>
              <div className="mt-5 space-y-4">
                {activityLog.length === 0 ? (
                  <EmptyState title="No activity yet" description="As the clinic begins working, changes will appear here automatically." />
                ) : (
                  activityLog.map((item, index) => (
                    <div key={`${item.label}-${index}`} className="flex gap-4 rounded-3xl border border-white/8 bg-white/4 px-4 py-4">
                      <div className="mt-1 h-3 w-3 rounded-full bg-[linear-gradient(135deg,#8b5cf6_0%,#14b8a6_100%)] shadow-lg shadow-emerald-500/30" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-4">
                          <p className="text-sm font-semibold text-white">{item.label}</p>
                          <span className="text-xs text-slate-500">{formatRelativeDate(item.at)}</span>
                        </div>
                        <p className="mt-1 text-sm text-slate-400">{item.description}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </Card>

            <Card>
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-lg font-semibold text-white">Recent reminders</h2>
                  <p className="mt-1 text-sm text-slate-400">Notifications from the backend.</p>
                </div>
                <Badge tone="accent">{notifications.length}</Badge>
              </div>
              <div className="mt-5 space-y-3">
                {notifications.length === 0 ? (
                  <EmptyState title="No notifications" description="Appointment reminders and treatment updates will appear here." />
                ) : (
                  notifications.slice(0, 6).map((item) => (
                    <div key={item.id} className="rounded-3xl border border-white/8 bg-white/4 px-4 py-4">
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-sm font-semibold text-white">{item.title}</p>
                        <Badge tone={item.level === 'warning' ? 'warning' : item.level === 'success' ? 'success' : 'info'}>{item.level}</Badge>
                      </div>
                      <p className="mt-2 text-sm text-slate-400">{item.message}</p>
                      <p className="mt-3 text-xs uppercase tracking-[0.24em] text-slate-500">{formatRelativeDate(item.created_at)}</p>
                    </div>
                  ))
                )}
              </div>
            </Card>
          </div>
        </>
      ) : null}
    </div>
  );
}
