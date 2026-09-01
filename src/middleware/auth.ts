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
  return jwt.sign({ userId: user.id, email: user.email } satisfies JwtPayload, JWT_SECRET, {
    expiresIn: '7d',
  });
}

export async function authenticate(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const token = authHeader.slice(7);
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as JwtPayload;
    const user = await prisma.user.findUnique({ where: { id: decoded.userId } });
    if (!user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    const authUser: AuthUser = {
      id: user.id,
      email: user.email,
      name: user.name,
    };
    req.user = authUser;
    next();
  } catch {
    return res.status(401).json({ error: 'Unauthorized' });
  }
}
