import { Request, Response, NextFunction, RequestHandler } from 'express';

/** Express 4 ignores errors from async handlers, leaving the app waiting forever. This reports them. */
export function wrap(handler: (req: any, res: Response, next: NextFunction) => Promise<unknown>): RequestHandler {
  return (req: Request, res: Response, next: NextFunction) => { handler(req, res, next).catch(next); };
}
