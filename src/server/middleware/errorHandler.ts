import type { NextFunction, Request, Response } from 'express';

export function apiNotFoundHandler(req: Request, res: Response): void {
  res.status(404).json({
    error: `Rota não encontrada: ${req.method} ${req.originalUrl}`,
  });
}

export function apiErrorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  const message =
    err instanceof Error ? err.message : 'Erro interno do servidor.';
  console.error('[API Error]', err);
  res.status(500).json({
    error: 'Não foi possível processar a solicitação no momento.',
    details: process.env.NODE_ENV === 'development' ? message : undefined,
  });
}
