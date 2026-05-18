import { PrismaClient } from '../generated/prisma/client.js';
import { mockDeep, mockReset, DeepMockProxy } from 'vitest-mock-extended';
import { beforeEach, vi } from 'vitest';
import { prisma } from '../config/database.js';

vi.mock('../config/database.js', () => ({
  prisma: mockDeep<PrismaClient>()
}));

export const prismaMock = prisma as DeepMockProxy<PrismaClient>;

beforeEach(() => {
  mockReset(prismaMock);
});