import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { prisma } from '../lib/prisma';
import type { AuthUser } from '../types';

const JWT_SECRET = process.env.JWT_SECRET || 'dev-only-secret-change-me';

export interface JwtPayload {
  userId: string;
  email: string;
}

export async function generateToken(user: { id: string; email: string }): Promise<string> {
  return jwt.sign({ userId: user.id, email: user.email } satisfies JwtPayload, JWT_SECRET);
}

export async function authenticate(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const token = authHeader.slice(7);
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as JwtPayload;
    const user: AuthUser | null = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: { id: true, email: true, name: true },
    });
    if (!user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    req.user = user;
    next();
  } catch {
    return res.status(401).json({ error: 'Unauthorized' });
  }
}
