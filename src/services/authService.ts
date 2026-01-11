import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { getDatabase } from '../models/database';
import { User } from '../models/types';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';
const SALT_ROUNDS = 10;

export interface RegisterDTO {
  email: string;
  password: string;
  role: 'organizer' | 'customer';
}

export interface LoginDTO {
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  user: Omit<User, 'passwordHash'>;
}

export class AuthService {
  async register(data: RegisterDTO): Promise<Omit<User, 'passwordHash'>> {
    const db = getDatabase();
    
    // Check if email already exists
    const existing = db.exec(`SELECT id FROM users WHERE email = ?`, [data.email]);
    if (existing.length > 0 && existing[0].values.length > 0) {
      throw new Error('Email already registered');
    }

    const id = uuidv4();
    const passwordHash = await bcrypt.hash(data.password, SALT_ROUNDS);
    const createdAt = new Date().toISOString();

    db.run(
      `INSERT INTO users (id, email, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?)`,
      [id, data.email, passwordHash, data.role, createdAt]
    );

    return {
      id,
      email: data.email,
      role: data.role,
      createdAt: new Date(createdAt),
    };
  }

  async login(data: LoginDTO): Promise<AuthResponse> {
    const db = getDatabase();
    
    const result = db.exec(
      `SELECT id, email, password_hash, role, created_at FROM users WHERE email = ?`,
      [data.email]
    );

    if (result.length === 0 || result[0].values.length === 0) {
      throw new Error('Invalid credentials');
    }

    const row = result[0].values[0];
    const user: User = {
      id: row[0] as string,
      email: row[1] as string,
      passwordHash: row[2] as string,
      role: row[3] as 'organizer' | 'customer',
      createdAt: new Date(row[4] as string),
    };

    const isValidPassword = await bcrypt.compare(data.password, user.passwordHash);
    if (!isValidPassword) {
      throw new Error('Invalid credentials');
    }

    const token = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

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

  verifyToken(token: string): { userId: string; email: string; role: 'organizer' | 'customer' } {
    try {
      const decoded = jwt.verify(token, JWT_SECRET) as {
        userId: string;
        email: string;
        role: 'organizer' | 'customer';
      };
      return decoded;
    } catch {
      throw new Error('Invalid token');
    }
  }

  async getUserById(userId: string): Promise<Omit<User, 'passwordHash'> | null> {
    const db = getDatabase();
    
    const result = db.exec(
      `SELECT id, email, role, created_at FROM users WHERE id = ?`,
      [userId]
    );

    if (result.length === 0 || result[0].values.length === 0) {
      return null;
    }

    const row = result[0].values[0];
    return {
      id: row[0] as string,
      email: row[1] as string,
      role: row[2] as 'organizer' | 'customer',
      createdAt: new Date(row[3] as string),
    };
  }
}

export const authService = new AuthService();
