import { cx } from './ui';

interface BarChartProps {
  values: Array<{ label: string; value: number }>;
  className?: string;
}

export function MiniBarChart({ values, className }: BarChartProps): JSX.Element {
  const max = Math.max(...values.map((item) => item.value), 1);

  return (
    <div className={cx('rounded-[1.75rem] border border-white/8 bg-white/4 p-4', className)}>
      <div className="mb-4 flex items-center justify-between gap-4">
        <p className="text-sm font-medium text-slate-200">Trend</p>
        <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Monthly</p>
      </div>
      <div className="flex h-44 items-end gap-3">
        {values.map((item) => {
          const height = Math.max(14, Math.round((item.value / max) * 100));

          return (
            <div key={item.label} className="flex flex-1 flex-col items-center gap-2">
              <div className="flex h-36 w-full items-end">
                <div
                  className="w-full rounded-t-2xl bg-[linear-gradient(180deg,rgba(139,92,246,0.95)_0%,rgba(20,184,166,0.9)_100%)] shadow-lg shadow-emerald-500/10"
                  style={{ height: `${height}%` }}
                />
              </div>
              <div className="text-[11px] text-slate-500">{item.label}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

interface LineChartProps {
  values: Array<{ label: string; value: number }>;
  className?: string;
}

export function MiniLineChart({ values, className }: LineChartProps): JSX.Element {
  const width = 520;
  const height = 180;
  const padding = 16;
  const max = Math.max(...values.map((item) => item.value), 1);

  const points = values.map((item, index) => {
    const x = values.length <= 1 ? width / 2 : padding + (index * (width - padding * 2)) / (values.length - 1);
    const y = height - padding - (item.value / max) * (height - padding * 2);
    return { x, y, label: item.label, value: item.value };
  });

  const path = points.map((point, index) => `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`).join(' ');

  return (
    <div className={cx('rounded-[1.75rem] border border-white/8 bg-white/4 p-4', className)}>
      <div className="mb-4 flex items-center justify-between gap-4">
        <p className="text-sm font-medium text-slate-200">Revenue curve</p>
        <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Year to date</p>
      </div>
      <svg viewBox={`0 0 ${width} ${height}`} className="h-44 w-full overflow-visible">
        <defs>
          <linearGradient id="line-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#8b5cf6" />
            <stop offset="100%" stopColor="#14b8a6" />
          </linearGradient>
        </defs>
        <path d={`${path}`} fill="none" stroke="url(#line-gradient)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        {points.map((point) => (
          <g key={point.label}>
            <circle cx={point.x} cy={point.y} r="5" fill="#0b1020" stroke="#14b8a6" strokeWidth="3" />
          </g>
        ))}
      </svg>
      <div className="mt-2 grid grid-cols-2 gap-2 text-[11px] text-slate-500 sm:grid-cols-4">
        {points.map((point) => (
          <div key={point.label} className="rounded-2xl border border-white/6 bg-black/10 px-3 py-2">
            <div className="text-slate-300">{point.label}</div>
            <div className="mt-1 text-slate-500">{point.value}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
