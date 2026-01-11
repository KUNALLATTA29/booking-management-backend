import { User } from '../models/types';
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
export declare class AuthService {
    register(data: RegisterDTO): Promise<Omit<User, 'passwordHash'>>;
    login(data: LoginDTO): Promise<AuthResponse>;
    verifyToken(token: string): {
        userId: string;
        email: string;
        role: 'organizer' | 'customer';
    };
    getUserById(userId: string): Promise<Omit<User, 'passwordHash'> | null>;
}
export declare const authService: AuthService;
//# sourceMappingURL=authService.d.ts.map