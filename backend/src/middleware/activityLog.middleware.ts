import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from './auth.middleware';
import { ActivityLog } from '../models/ActivityLog';

export const logActivity = (action: string, resource: string) => {
  return async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    // Capture the original send method
    const originalSend = res.send;

    res.send = function (body): Response {
      // Restore original send to avoid recursion
      res.send = originalSend;

      // Only log successful operations
      if (res.statusCode >= 200 && res.statusCode < 300 && req.user) {
        // Find resourceId if present in params or response body
        let resourceId = req.params.id;
        try {
          const parsedBody = JSON.parse(body);
          if (parsedBody.data && parsedBody.data._id && !resourceId) {
            resourceId = parsedBody.data._id;
          }
        } catch (e) {
          // Ignore parse error
        }

        ActivityLog.create({
          userId: req.user._id,
          action,
          resource,
          resourceId,
          details: { method: req.method, path: req.originalUrl, query: req.query },
          ipAddress: req.ip || req.socket.remoteAddress || 'unknown',
          userAgent: req.get('user-agent') || 'unknown',
        }).catch((err) => console.error('Error logging activity:', err));
      }

      // Call the original send
      return originalSend.call(this, body);
    };

    next();
  };
};
