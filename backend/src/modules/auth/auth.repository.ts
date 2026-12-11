import { Role, User } from '@prisma/client';
import { prisma } from '../../config/prisma.js';

export interface CreateUserParams {
  name: string;
  email: string;
  passwordHash: string;
  role?: Role;
}

export class AuthRepository {
  async findByEmail(email: string): Promise<User | null> {
    return prisma.user.findUnique({ where: { email } });
  }

  async createUser(data: CreateUserParams): Promise<User> {
    return prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        passwordHash: data.passwordHash,
        role: data.role ?? Role.USER,
      },
    });
  }
}

export const authRepository = new AuthRepository();
