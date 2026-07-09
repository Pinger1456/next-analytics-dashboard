// Prisma-клиент как singleton — иначе в dev при HMR создаётся новый инстанс
// на каждый reload, коннекты копятся. Стандартный паттерн из Prisma-доков.

import { PrismaClient } from '@prisma/client';

const globalForPrisma = global as unknown as { prisma?: PrismaClient };

export const prisma =
  globalForPrisma.prisma ?? new PrismaClient({ log: ['warn', 'error'] });

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;
