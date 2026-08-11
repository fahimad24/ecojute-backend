import { Request, Response, NextFunction } from 'express';
import { sendResponse } from '../lib/response';
import { AuthRequest } from './auth';

export const authorize = (...roles: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return sendResponse(res, 401, 'Unauthorized');
    }
    if (!roles.includes(req.user.role)) {
      return sendResponse(res, 403, 'Forbidden: Insufficient permissions');
    }
    next();
  };
};
