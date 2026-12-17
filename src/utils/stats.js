// rows: [{ device, value }] -> { device: { min, max, avg, count, last } }
export function statsByDevice(rows) {
  const out = {};
  for (const r of rows) {
    const v = Number(r.value);
    if (!Number.isFinite(v)) continue;
    const s = (out[r.device] ||= { min: v, max: v, sum: 0, count: 0, last: v });
    s.min = Math.min(s.min, v);
    s.max = Math.max(s.max, v);
    s.sum += v;
    s.count += 1;
    s.last = v;
  }
  for (const s of Object.values(out)) s.avg = s.sum / s.count;
  return out;
}

export const fmtNum = (v, digits = 1) =>
  Number.isFinite(Number(v)) ? Number(v).toFixed(digits) : "–";
