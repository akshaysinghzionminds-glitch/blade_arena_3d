import type { IncomingMessage, ServerResponse } from 'node:http';
import { createApiApp } from '../server';

const app = createApiApp();

export default function handler(req: IncomingMessage, res: ServerResponse) {
  if (req.url && !req.url.startsWith('/api')) {
    req.url = `/api${req.url.startsWith('/') ? '' : '/'}${req.url}`;
  } else if (!req.url) {
    req.url = '/api';
  }
  return app(req as Parameters<typeof app>[0], res as Parameters<typeof app>[1]);
}
