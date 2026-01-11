"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authenticate = authenticate;
const authService_1 = require("../services/authService");
function authenticate(req, res, next) {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
        res.status(401).json({ error: 'Unauthorized', message: 'No token provided' });
        return;
    }
    const parts = authHeader.split(' ');
    if (parts.length !== 2 || parts[0] !== 'Bearer') {
        res.status(401).json({ error: 'Unauthorized', message: 'Invalid token format' });
        return;
    }
    const token = parts[1];
    try {
        const decoded = authService_1.authService.verifyToken(token);
        req.user = decoded;
        next();
    }
    catch {
        res.status(401).json({ error: 'Unauthorized', message: 'Invalid token' });
    }
}
//# sourceMappingURL=authMiddleware.js.map