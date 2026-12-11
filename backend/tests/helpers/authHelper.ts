import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { Role } from '@prisma/client';
import { prisma } from '../../src/config/prisma.js';
import { env } from '../../src/config/env.js';

export async function createTestUser(overrides?: {
  name?: string;
  email?: string;
  password?: string;
  role?: Role;
}) {
  const password = overrides?.password ?? 'Password123!';
  const passwordHash = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: {
      name: overrides?.name ?? 'Test User',
      email: overrides?.email ?? `user-${Date.now()}-${Math.random()}@example.com`,
      passwordHash,
      role: overrides?.role ?? Role.USER,
    },
  });

  const token = jwt.sign(
    { sub: user.id, email: user.email, role: user.role },
    env.JWT_SECRET,
    { expiresIn: '1h' },
  );

  return { user, token, password };
}
