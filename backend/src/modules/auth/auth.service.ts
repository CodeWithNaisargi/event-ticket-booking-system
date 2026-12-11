import bcrypt from 'bcryptjs';
import jwt, { SignOptions } from 'jsonwebtoken';
import { User } from '@prisma/client';
import { env } from '../../config/env.js';
import { ConflictError, UnauthorizedError } from '../../errors/AppError.js';
import { authRepository, AuthRepository } from './auth.repository.js';
import { LoginInput, RegisterInput } from './auth.schema.js';

const SALT_ROUNDS = 10;

export interface SafeUser {
  id: string;
  name: string;
  email: string;
  role: User['role'];
  createdAt: Date;
}

export interface AuthResult {
  user: SafeUser;
  token: string;
}

export class AuthService {
  constructor(private readonly repo: AuthRepository = authRepository) {}

  async register(input: RegisterInput): Promise<AuthResult> {
    const existing = await this.repo.findByEmail(input.email);
    if (existing) {
      throw new ConflictError('An account with this email already exists');
    }

    const passwordHash = await bcrypt.hash(input.password, SALT_ROUNDS);
    const user = await this.repo.createUser({
      name: input.name,
      email: input.email,
      passwordHash,
    });

    return {
      user: this.toSafeUser(user),
      token: this.signToken(user),
    };
  }

  async login(input: LoginInput): Promise<AuthResult> {
    const user = await this.repo.findByEmail(input.email);
    if (!user) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const valid = await bcrypt.compare(input.password, user.passwordHash);
    if (!valid) {
      throw new UnauthorizedError('Invalid email or password');
    }

    return {
      user: this.toSafeUser(user),
      token: this.signToken(user),
    };
  }

  private toSafeUser(user: User): SafeUser {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt,
    };
  }

  private signToken(user: User): string {
    const options: SignOptions = {
      expiresIn: env.JWT_EXPIRES_IN as SignOptions['expiresIn'],
    };
    return jwt.sign({ sub: user.id, email: user.email, role: user.role }, env.JWT_SECRET, options);
  }
}

export const authService = new AuthService();
