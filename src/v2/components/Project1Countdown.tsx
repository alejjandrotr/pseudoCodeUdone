import React, { useEffect, useState } from 'react';
import { Clock, AlertTriangle } from 'lucide-react';

// Fecha límite fija: Viernes 11 de diciembre de 2026, 11:59:59 PM (hora Venezuela UTC-4)
export const PROJECT_1_DEADLINE_ISO = '2026-12-11T23:59:59-04:00';
export const PROJECT_1_DEADLINE_LABEL = 'Viernes 11 • 12:00 AM';

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  expired: boolean;
}

function calcTimeLeft(): TimeLeft {
  const diff = new Date(PROJECT_1_DEADLINE_ISO).getTime() - Date.now();
  if (diff <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0, expired: true };
  const t = Math.floor(diff / 1000);
  return {
    days: Math.floor(t / 86400),
    hours: Math.floor((t % 86400) / 3600),
    minutes: Math.floor((t % 3600) / 60),
    seconds: t % 60,
    expired: false,
  };
}

export const Project1Countdown: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const [left, setLeft] = useState<TimeLeft>(() => calcTimeLeft());

  useEffect(() => {
    const id = window.setInterval(() => setLeft(calcTimeLeft()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const pad = (n: number) => String(n).padStart(2, '0');

  if (left.expired) {
    return (
      <div className="rounded-xl bg-[#ffe0e0] border-2 border-[#141b2d] px-3 py-2 flex items-center gap-2 text-xs font-black text-[#9b1c1c]">
        <AlertTriangle className="w-4 h-4 text-[#e5383b] shrink-0" />
        Plazo cerrado ({PROJECT_1_DEADLINE_LABEL})
      </div>
    );
  }

  const units = [
    { label: 'días', value: pad(left.days) },
    { label: 'hrs', value: pad(left.hours) },
    { label: 'min', value: pad(left.minutes) },
    { label: 'seg', value: pad(left.seconds) },
  ];

  return (
    <div
      className={`rounded-xl bg-[#fff3b0] border-2 border-[#141b2d] ${
        compact ? 'px-3 py-2' : 'px-4 py-3 shadow-[3px_3px_0px_#141b2d]'
      }`}
    >
      <div className="flex items-center justify-between gap-2 mb-1.5">
        <span className="inline-flex items-center gap-1 text-[11px] font-black uppercase text-[#141b2d]">
          <Clock className="w-3.5 h-3.5 text-[#e5383b]" />
          Cierra en
        </span>
        <span className="text-[10px] font-bold text-[#7c4a03]">{PROJECT_1_DEADLINE_LABEL}</span>
      </div>
      <div className="flex items-center gap-1">
        {units.map((u, i) => (
          <React.Fragment key={u.label}>
            <div className="flex-1 text-center">
              <span className="futurama-display text-lg leading-none text-[#141b2d]">{u.value}</span>
              <span className="block text-[9px] font-extrabold uppercase text-[#7c4a03]">{u.label}</span>
            </div>
            {i < units.length - 1 && (
              <span className="futurama-display text-base text-[#e5383b] -mt-3">:</span>
            )}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};
