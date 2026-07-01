import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import type { ReportsOverview } from '../../types/api';
import { Badge, Button, Card, EmptyState, ProgressBar, SkeletonBlock, StatCard } from '../../components/ui';
import { MiniBarChart, MiniLineChart } from '../../components/charts';
import { formatCurrency } from '../../lib/format';

export function ReportsPage(): JSX.Element {
  const [data, setData] = useState<ReportsOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async (): Promise<void> => {
    setLoading(true);
    setError(null);

    try {
      const response = await api.get<ReportsOverview>('/reports/overview');
      setData(response.data);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Unable to load reports.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const appointments = data?.appointments_by_month.map((item) => ({ label: item.month.slice(5), value: Number(item.total) })) ?? [];
  const revenue = data?.payments_by_month.map((item) => ({ label: item.month.slice(5), value: Number(item.total) })) ?? [];

  return (
    <div className="space-y-6">
      <Card>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.28em] text-slate-400">Reports</p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white">Operational metrics and productivity</h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400">These summaries are calculated from the live database so you can judge demand, revenue, and output without placeholder data.</p>
          </div>
          <Button variant="secondary" onClick={() => void load()} leadingIcon="spark">Refresh</Button>
        </div>
      </Card>

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, index) => <SkeletonBlock key={index} className="h-32" />)}
        </div>
      ) : error ? (
        <Card>
          <EmptyState title="Reports unavailable" description={error} action={<Button onClick={() => void load()}>Retry</Button>} />
        </Card>
      ) : data ? (
        <>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Paid payments" value={data.payment_statistics.paid} icon="payments" tone="emerald" />
            <StatCard label="Pending payments" value={data.payment_statistics.pending} icon="calendar" tone="amber" />
            <StatCard label="Completed treatments" value={data.treatment_statistics.completed} icon="treatments" tone="violet" />
            <StatCard label="Revenue total" value={formatCurrency(data.payment_statistics.revenue_total)} icon="chart" tone="cyan" />
          </div>

          <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
            <MiniBarChart values={appointments} />
            <MiniLineChart values={revenue} />
          </div>

          <div className="grid gap-6 xl:grid-cols-[1fr_1fr]">
            <Card>
              <h2 className="text-lg font-semibold text-white">Treatment popularity</h2>
              <div className="mt-5 space-y-4">
                {data.treatment_popularity.map((item, index) => (
                  <ProgressBar key={item.name} label={item.name} value={Number(item.total)} max={Math.max(...data.treatment_popularity.map((entry) => Number(entry.total)), 1)} />
                ))}
              </div>
            </Card>

            <Card>
              <h2 className="text-lg font-semibold text-white">Dentist productivity</h2>
              <div className="mt-5 space-y-3">
                {data.dentist_productivity.map((item) => (
                  <div key={item.id} className="rounded-3xl border border-white/8 bg-white/4 px-4 py-4">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <p className="text-sm font-semibold text-white">{item.name}</p>
                        <p className="mt-1 text-sm text-slate-400">{item.specialty}</p>
                      </div>
                      <Badge tone={item.active ? 'success' : 'neutral'}>{item.active ? 'active' : 'inactive'}</Badge>
                    </div>
                    <div className="mt-4 grid grid-cols-2 gap-3 text-sm text-slate-300">
                      <div className="rounded-2xl border border-white/8 bg-black/10 px-3 py-3">{item.completed_appointments_count} completed appointments</div>
                      <div className="rounded-2xl border border-white/8 bg-black/10 px-3 py-3">{item.treatments_count} treatments</div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </>
      ) : null}
    </div>
  );
}
