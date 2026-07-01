import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import { Button, Icon } from '../components/ui';

type ToastTone = 'success' | 'error' | 'info';

interface ToastItem {
  id: number;
  title: string;
  description?: string;
  tone: ToastTone;
}

interface ToastContextValue {
  success: (title: string, description?: string) => void;
  error: (title: string, description?: string) => void;
  info: (title: string, description?: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function useToast(): ToastContextValue {
  const value = useContext(ToastContext);

  if (!value) {
    throw new Error('useToast must be used inside ToastProvider.');
  }

  return value;
}

export function ToastProvider({ children }: { children: ReactNode }): JSX.Element {
  const [items, setItems] = useState<ToastItem[]>([]);

  const push = (tone: ToastTone, title: string, description?: string): void => {
    const id = Number(`${Date.now()}${Math.floor(Math.random() * 1000)}`);
    setItems((current) => [...current, { id, title, description, tone }]);
    window.setTimeout(() => {
      setItems((current) => current.filter((item) => item.id !== id));
    }, 4200);
  };

  const value = useMemo<ToastContextValue>(() => ({
    success: (title, description) => push('success', title, description),
    error: (title, description) => push('error', title, description),
    info: (title, description) => push('info', title, description),
  }), []);

  return (
    <ToastContext.Provider value={value}>
      {children}

      <div className="pointer-events-none fixed right-4 top-4 z-[90] flex w-[min(100vw-2rem,22rem)] flex-col gap-3">
        {items.map((item) => (
          <div
            key={item.id}
            className={`pointer-events-auto rounded-2xl border px-4 py-3 shadow-2xl backdrop-blur-xl animate-slide-in ${item.tone === 'success' ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-50' : ''} ${item.tone === 'error' ? 'border-rose-500/30 bg-rose-500/10 text-rose-50' : ''} ${item.tone === 'info' ? 'border-cyan-500/30 bg-cyan-500/10 text-cyan-50' : ''}`}
          >
            <div className="flex items-start gap-3">
              <div className={`mt-0.5 rounded-full p-2 ${item.tone === 'success' ? 'bg-emerald-400/15' : ''} ${item.tone === 'error' ? 'bg-rose-400/15' : ''} ${item.tone === 'info' ? 'bg-cyan-400/15' : ''}`}>
                <Icon name={item.tone === 'success' ? 'check' : item.tone === 'error' ? 'alert' : 'spark'} className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">{item.title}</p>
                {item.description ? <p className="mt-1 text-sm opacity-80">{item.description}</p> : null}
              </div>
              <Button variant="ghost" size="sm" className="text-current hover:bg-white/10" onClick={() => setItems((current) => current.filter((toast) => toast.id !== item.id))}>
                <span className="sr-only">Dismiss</span>
                <Icon name="close" className="h-4 w-4" />
              </Button>
            </div>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}