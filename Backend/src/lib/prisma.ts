import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

const DEFAULT_TIMEZONE = 'Asia/Kolkata';

export async function getUserTimezone(userId: string): Promise<string> {
  const settings = await prisma.userSettings.findUnique({ where: { userId } });
  return settings?.timezone || DEFAULT_TIMEZONE;
}
