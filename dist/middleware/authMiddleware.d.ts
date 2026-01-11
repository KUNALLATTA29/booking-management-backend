import { Request, Response, NextFunction } from 'express';
export interface AuthenticatedRequest extends Request {
    user?: {
        userId: string;
        email: string;
        role: 'organizer' | 'customer';
    };
}
export declare function authenticate(req: AuthenticatedRequest, res: Response, next: NextFunction): void;
//# sourceMappingURL=authMiddleware.d.ts.map