const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function fmtDate(iso?: string | null): string {
  if (!iso) return '—';
  const d = new Date(iso.length <= 10 ? iso + 'T00:00:00' : iso);
  if (isNaN(d.getTime())) return '—';
  return `${d.getDate()} ${MON[d.getMonth()]} ${d.getFullYear()}`;
}

export function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

export function daysUntil(iso?: string | null): number | null {
  if (!iso) return null;
  const d = new Date(iso.length <= 10 ? iso + 'T00:00:00' : iso);
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  return Math.round((d.getTime() - now.getTime()) / 86_400_000);
}

export function dueTone(iso?: string | null): { tone: 'ok' | 'soon' | 'over'; label: string } {
  const n = daysUntil(iso);
  if (n == null) return { tone: 'ok', label: '—' };
  if (n < 0) return { tone: 'over', label: `${-n}d overdue` };
  if (n <= 45) return { tone: 'soon', label: `in ${n}d` };
  return { tone: 'ok', label: fmtDate(iso) };
}

export function heatStatus(): { tone: 'ok' | 'soon' | 'over'; title: string; body: string } {
  const m = new Date().getMonth();
  if (m >= 4 && m <= 8)
    return { tone: 'over', title: 'High heat risk', body: 'Walk only at dawn or late night. Check the pavement with your hand first.' };
  if (m === 3 || m === 9)
    return { tone: 'soon', title: 'Rising heat', body: 'Midday is getting dangerous. Move walks to early morning and evening.' };
  return { tone: 'ok', title: 'Milder season', body: 'Still avoid the hottest part of the day and keep walks calm.' };
}
