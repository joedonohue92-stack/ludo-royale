import { useEffect, useState } from 'react';

/** Offset between the server clock and this device clock, set from server payloads. */
let clockOffsetMs = 0;

export function syncServerClock(serverNow: number | undefined): void {
  if (typeof serverNow === 'number' && Number.isFinite(serverNow)) {
    clockOffsetMs = serverNow - Date.now();
  }
}

export function serverNow(): number {
  return Date.now() + clockOffsetMs;
}

export function useCountdown(deadline: number | null | undefined, totalMs = 10000) {
  const [now, setNow] = useState(() => serverNow());

  useEffect(() => {
    if (!deadline) return;
    setNow(serverNow());
    const id = window.setInterval(() => setNow(serverNow()), 100);
    return () => window.clearInterval(id);
  }, [deadline]);

  if (!deadline) {
    return { remainingMs: 0, seconds: 0, pct: 0, progress: 0 };
  }
  const remainingMs = Math.max(0, deadline - now);
  const progress = totalMs > 0 ? Math.min(1, remainingMs / totalMs) : 0;
  return {
    remainingMs,
    seconds: Math.ceil(remainingMs / 1000),
    pct: progress,
    progress
  };
}
