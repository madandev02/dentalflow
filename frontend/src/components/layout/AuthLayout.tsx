import type { ReactNode } from 'react';

export function AuthLayout({ children }: { children: ReactNode }): JSX.Element {
  return (
    <div className="min-h-screen overflow-hidden bg-[radial-gradient(circle_at_top_left,_rgba(139,92,246,0.28),_transparent_35%),radial-gradient(circle_at_top_right,_rgba(20,184,166,0.18),_transparent_30%),linear-gradient(180deg,#070814_0%,#090b12_55%,#05060c_100%)] text-slate-100">
      <div className="absolute inset-0 opacity-70 [background-image:linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] [background-size:96px_96px]" />
      <div className="relative z-10 grid min-h-screen grid-cols-1 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="hidden items-end px-8 py-10 lg:flex xl:px-14">
          <div className="max-w-xl">
            <div className="mb-6 inline-flex items-center gap-3 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-200 backdrop-blur-xl">
              <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_24px_rgba(52,211,153,0.9)]" />
              Built for daily clinic operations
            </div>
            <h1 className="text-5xl font-semibold tracking-tight text-white xl:text-6xl">
              DentalFlow keeps the clinic moving without feeling like software.
            </h1>
            <p className="mt-6 max-w-lg text-base leading-7 text-slate-300 xl:text-lg">
              Built for administrators, receptionists, and dentists. The interface stays calm and operational so appointments, patients, payments, reports, and clinical history are easy to work with.
            </p>
            <div className="mt-10 grid grid-cols-1 gap-4 text-sm text-slate-300 sm:grid-cols-2">
              <div className="rounded-3xl border border-white/10 bg-white/5 p-4 backdrop-blur-xl">
                <p className="text-xs uppercase tracking-[0.25em] text-violet-200">Front desk</p>
                <p className="mt-2 text-base text-white">Patient intake, appointments, and reminders</p>
              </div>
              <div className="rounded-3xl border border-white/10 bg-white/5 p-4 backdrop-blur-xl">
                <p className="text-xs uppercase tracking-[0.25em] text-emerald-200">Clinical team</p>
                <p className="mt-2 text-base text-white">Treatments, records, and dentist schedules</p>
              </div>
              <div className="rounded-3xl border border-white/10 bg-white/5 p-4 backdrop-blur-xl">
                <p className="text-xs uppercase tracking-[0.25em] text-cyan-200">Billing</p>
                <p className="mt-2 text-base text-white">Payments, balances, and monthly revenue</p>
              </div>
              <div className="rounded-3xl border border-white/10 bg-white/5 p-4 backdrop-blur-xl">
                <p className="text-xs uppercase tracking-[0.25em] text-amber-200">Visibility</p>
                <p className="mt-2 text-base text-white">Loading, empty, error, and toast states</p>
              </div>
            </div>
          </div>
        </div>
        <div className="flex items-center justify-center px-4 py-8 sm:px-6 lg:px-8 xl:px-10">
          <div className="w-full max-w-md">{children}</div>
        </div>
      </div>
    </div>
  );
}