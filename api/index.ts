import type { IncomingMessage, ServerResponse } from 'http';
import app from '../server.ts';

export default function handler(req: IncomingMessage, res: ServerResponse) {
  const originalUrl = req.headers['x-forwarded-uri'] || req.headers['x-vercel-original-url'];
  if (typeof originalUrl === 'string' && originalUrl.startsWith('/api') && req.url && !req.url.startsWith('/api')) {
    req.url = originalUrl;
  }
  return app(req, res);
}
