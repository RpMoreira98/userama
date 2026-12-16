import type { NextFunction, Request, Response } from 'express';
import { authService } from '../services/auth.service.ts';

export function requireAdminAuth(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Autenticação administrativa necessária.' });
    return;
  }

  const token = header.slice('Bearer '.length).trim();
  if (!authService.verifySessionToken(token)) {
    res.status(401).json({ error: 'Sessão expirada ou inválida. Entre novamente.' });
    return;
  }

  next();
}
