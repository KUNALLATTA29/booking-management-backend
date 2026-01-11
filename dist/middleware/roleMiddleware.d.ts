import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from './authMiddleware';
export declare function requireRole(...allowedRoles: Array<'organizer' | 'customer'>): (req: AuthenticatedRequest, res: Response, next: NextFunction) => void;
//# sourceMappingURL=roleMiddleware.d.ts.map