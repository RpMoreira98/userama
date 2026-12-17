import './src/server/lib/appRoot.ts';
import './src/server/lib/envGuard.ts';
import cors from 'cors';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { APP_ROOT } from './src/server/lib/appRoot.ts';
import {
  apiErrorHandler,
  apiNotFoundHandler,
} from './src/server/middleware/errorHandler.ts';
import adminRouter from './src/server/routes/admin.routes.ts';
import productRouter from './src/server/routes/product.routes.ts';

async function startServer(): Promise<void> {
  const isProd = process.env.NODE_ENV === 'production';

  const app = express();
  const port = Number(process.env.PORT) || 3000;

  app.set('trust proxy', 1);

  const configuredOrigins = (process.env.CORS_ORIGIN ?? '')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  app.use(
    cors((req, callback) => {
      const origin = req.header('Origin');
      const baseOptions = {
        methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization'],
      };

      if (!origin) {
        callback(null, { ...baseOptions, origin: true });
        return;
      }

      try {
        const parsed = new URL(origin);
        const requestHost = req.header('Host');
        const isSameHost = Boolean(requestHost && parsed.host === requestHost);
        const isConfigured = configuredOrigins.includes(origin);
        const isTrustedPlatform =
          parsed.hostname === 'localhost' ||
          parsed.hostname === '127.0.0.1' ||
          parsed.hostname.endsWith('.run.app') ||
          parsed.hostname.endsWith('.onrender.com') ||
          parsed.hostname.endsWith('.hostingersite.com');

        const allowed =
          isSameHost ||
          (configuredOrigins.length > 0 ? isConfigured : isTrustedPlatform);

        callback(null, { ...baseOptions, origin: allowed });
      } catch {
        callback(null, { ...baseOptions, origin: false });
      }
    })
  );

  app.use(express.json({ limit: '8mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', store: 'USERAMA' });
  });

  app.use('/api/admin', adminRouter);
  app.use('/api', productRouter);
  app.use('/api', apiNotFoundHandler);
  app.use(apiErrorHandler);

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      root: APP_ROOT,
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(APP_ROOT, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res
          .status(404)
          .send('Build de produção não encontrado. Execute npm run build.');
      }
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`USERAMA servidor rodando em http://0.0.0.0:${port}`);
  });
}

startServer().catch((error) => {
  console.error('Falha ao iniciar servidor USERAMA:', error);
  process.exit(1);
});
