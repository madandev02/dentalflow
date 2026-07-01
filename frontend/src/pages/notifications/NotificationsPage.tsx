import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { Badge, Button, Card, EmptyState, SkeletonBlock } from '../../components/ui';
import { formatRelativeDate } from '../../lib/format';

interface NotificationItem {
  id: string;
  type: string;
  level: string;
  title: string;
  message: string;
  created_at: string;
}

export function NotificationsPage(): JSX.Element {
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async (): Promise<void> => {
    setLoading(true);
    setError(null);

    try {
      const response = await api.get<{ data: NotificationItem[] }>('/notifications');
      setItems(response.data.data ?? []);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Unable to load notifications.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  return (
    <div className="space-y-6">
      <Card>
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.28em] text-slate-400">Notifications</p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white">Activity reminders and alert feed</h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400">This page mirrors the clinic activity stream, including appointment reminders and treatment updates.</p>
          </div>
          <Button variant="secondary" onClick={() => void load()}>Refresh</Button>
        </div>
      </Card>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 6 }).map((_, index) => <SkeletonBlock key={index} className="h-24" />)}
        </div>
      ) : error ? (
        <Card>
          <EmptyState title="Notifications unavailable" description={error} action={<Button onClick={() => void load()}>Retry</Button>} />
        </Card>
      ) : items.length === 0 ? (
        <Card>
          <EmptyState title="No notifications" description="Appointment reminders and treatment alerts will appear here automatically." />
        </Card>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <Card key={item.id} className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <div className="flex items-center gap-3">
                  <h2 className="text-lg font-semibold text-white">{item.title}</h2>
                  <Badge tone={item.level === 'warning' ? 'warning' : item.level === 'success' ? 'success' : 'info'}>{item.level}</Badge>
                </div>
                <p className="mt-2 text-sm text-slate-400">{item.message}</p>
              </div>
              <div className="text-xs uppercase tracking-[0.24em] text-slate-500">{formatRelativeDate(item.created_at)}</div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
