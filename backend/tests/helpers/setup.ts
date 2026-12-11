import { beforeAll, afterAll, beforeEach } from 'vitest';
import { prisma } from '../../src/config/prisma.js';

beforeAll(async () => {
  await prisma.$connect();
});

beforeEach(async () => {
  await prisma.booking.deleteMany();
  await prisma.event.deleteMany();
  await prisma.user.deleteMany();
});

afterAll(async () => {
  await prisma.$disconnect();
});
