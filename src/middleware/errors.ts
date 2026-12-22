import { Request, Response, NextFunction } from 'express';

/** Logs every unhandled error. Problems with the request itself (bad JSON, too large) keep their own status. */
export function errorHandler(err: Error & { status?: number }, req: Request, res: Response, _next: NextFunction) {
  const status = err.status && err.status >= 400 && err.status < 500 ? err.status : 500;
  if (status === 500) {
    console.error(`[${new Date().toISOString()}] UNHANDLED ERROR — ${req.method} ${req.path}`, { message: err.message, stack: err.stack });
  }
  const messages: Record<number, string> = { 413: 'That image is too large. Please take a new photo.', 500: 'An unexpected error occurred. Please try again.' };
  res.status(status).json({ error: messages[status] ?? 'The request could not be read.' });
}
