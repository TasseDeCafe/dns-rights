import { createHash, randomBytes } from 'node:crypto';

interface Window {
  count: number;
  resetAt: number;
}

/**
 * Fixed-window, in-memory rate limiter. Keys are hashed with a per-process salt,
 * so neither IP addresses nor email addresses are kept in memory in clear text.
 */
export class RateLimiter {
  readonly #windows = new Map<string, Window>();
  readonly #salt = randomBytes(16);

  readonly limit: number;
  readonly windowMs: number;
  readonly now: () => number;

  constructor(limit: number, windowMs: number, now: () => number = Date.now) {
    this.limit = limit;
    this.windowMs = windowMs;
    this.now = now;
  }

  /** Counts one hit and returns false when the key is over its limit. */
  hit(key: string): boolean {
    const id = createHash('sha256').update(this.#salt).update(key).digest('base64url');
    const now = this.now();
    if (this.#windows.size > 10_000) this.#sweep(now);
    const win = this.#windows.get(id);
    if (!win || win.resetAt <= now) {
      this.#windows.set(id, { count: 1, resetAt: now + this.windowMs });
      return true;
    }
    win.count += 1;
    return win.count <= this.limit;
  }

  #sweep(now: number): void {
    for (const [id, win] of this.#windows) if (win.resetAt <= now) this.#windows.delete(id);
  }
}
