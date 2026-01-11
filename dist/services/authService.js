"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authService = exports.AuthService = void 0;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const uuid_1 = require("uuid");
const database_1 = require("../models/database");
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';
const SALT_ROUNDS = 10;
class AuthService {
    async register(data) {
        const db = (0, database_1.getDatabase)();
        // Check if email already exists
        const existing = db.exec(`SELECT id FROM users WHERE email = ?`, [data.email]);
        if (existing.length > 0 && existing[0].values.length > 0) {
            throw new Error('Email already registered');
        }
        const id = (0, uuid_1.v4)();
        const passwordHash = await bcryptjs_1.default.hash(data.password, SALT_ROUNDS);
        const createdAt = new Date().toISOString();
        db.run(`INSERT INTO users (id, email, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?)`, [id, data.email, passwordHash, data.role, createdAt]);
        return {
            id,
            email: data.email,
            role: data.role,
            createdAt: new Date(createdAt),
        };
    }
    async login(data) {
        const db = (0, database_1.getDatabase)();
        const result = db.exec(`SELECT id, email, password_hash, role, created_at FROM users WHERE email = ?`, [data.email]);
        if (result.length === 0 || result[0].values.length === 0) {
            throw new Error('Invalid credentials');
        }
        const row = result[0].values[0];
        const user = {
            id: row[0],
            email: row[1],
            passwordHash: row[2],
            role: row[3],
            createdAt: new Date(row[4]),
        };
        const isValidPassword = await bcryptjs_1.default.compare(data.password, user.passwordHash);
        if (!isValidPassword) {
            throw new Error('Invalid credentials');
        }
        const token = jsonwebtoken_1.default.sign({ userId: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '24h' });
        return {
            token,
            user: {
                id: user.id,
                email: user.email,
                role: user.role,
                createdAt: user.createdAt,
            },
        };
    }
    verifyToken(token) {
        try {
            const decoded = jsonwebtoken_1.default.verify(token, JWT_SECRET);
            return decoded;
        }
        catch {
            throw new Error('Invalid token');
        }
    }
    async getUserById(userId) {
        const db = (0, database_1.getDatabase)();
        const result = db.exec(`SELECT id, email, role, created_at FROM users WHERE id = ?`, [userId]);
        if (result.length === 0 || result[0].values.length === 0) {
            return null;
        }
        const row = result[0].values[0];
        return {
            id: row[0],
            email: row[1],
            role: row[2],
            createdAt: new Date(row[3]),
        };
    }
}
exports.AuthService = AuthService;
exports.authService = new AuthService();
//# sourceMappingURL=authService.js.map