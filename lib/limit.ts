// In-memory limiter. Use Redis (e.g. Upstash) if you run more than one server instance.
const m = new Map<string, { n: number; t: number }>();
export function hit(key: string, max: number, windowMs: number) {
  const now = Date.now();
  const e = m.get(key);
  if (!e || now > e.t) { m.set(key, { n: 1, t: now + windowMs }); return true; }
  return ++e.n <= max;
}
