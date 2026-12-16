import type { NextFunction, Request, Response } from 'express';

interface RateLimitBucket {
  count: number;
  resetAt: number;
}

const WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 10;
const attemptsByIp = new Map<string, RateLimitBucket>();

setInterval(() => {
  const now = Date.now();
  for (const [ip, entry] of attemptsByIp.entries()) {
    if (entry.resetAt <= now) {
      attemptsByIp.delete(ip);
    }
  }
}, WINDOW_MS).unref();

export function adminAuthRateLimit(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  const now = Date.now();
  const existing = attemptsByIp.get(ip);

  if (!existing || existing.resetAt <= now) {
    attemptsByIp.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    next();
    return;
  }

  if (existing.count >= MAX_ATTEMPTS) {
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((existing.resetAt - now) / 1000)
    );
    res.setHeader('Retry-After', String(retryAfterSeconds));
    res.status(429).json({
      error:
        'Muitas tentativas de acesso. Aguarde alguns minutos antes de tentar novamente.',
    });
    return;
  }

  existing.count += 1;
  next();
}
