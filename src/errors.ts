// One error type for every known failure. The route turns it into clean JSON.
export class HttpError extends Error {
  constructor(public status: number, public code: string, message: string) { super(message); }
}
export const bad = (code: string, message: string) => new HttpError(400, code, message);          // malformed input
export const upstream = (message: string) => new HttpError(502, 'upstream_unavailable', message); // SEC failed (not the caller's fault)

/** Reject if `p` takes longer than `ms`: keeps every answer under ~10s. */
export function withDeadline<T>(p: Promise<T>, ms: number): Promise<T> {
  let t: NodeJS.Timeout;
  const timeout = new Promise<never>((_, rej) => { t = setTimeout(() => rej(new HttpError(504, 'upstream_timeout', 'SEC EDGAR did not answer in time. Try again.')), ms); });
  return Promise.race([p, timeout]).finally(() => clearTimeout(t));
}
