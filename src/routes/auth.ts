import { Router, Request, Response } from 'express';
import crypto from 'crypto';
import { authenticate, generateToken } from '../middleware/auth';
import { prisma } from '../lib/prisma';

const router = Router();

const APP_EMAIL = (process.env.APP_EMAIL || '').trim().toLowerCase();
const APP_PASSWORD = process.env.APP_PASSWORD || '';

function safeEqual(a: string, b: string): boolean {
  const ba = Buffer.from(String(a));
  const bb = Buffer.from(String(b));
  return ba.length === bb.length && crypto.timingSafeEqual(ba, bb);
}

router.post('/login', async (req: Request, res: Response) => {
  try {
    const { email, password } = (req.body ?? {}) as { email?: string; password?: string };

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }
    if (!APP_EMAIL || !APP_PASSWORD) {
      return res
        .status(500)
        .json({ error: 'Login is not configured. Set APP_EMAIL and APP_PASSWORD on the server.' });
    }
    if (email.trim().toLowerCase() !== APP_EMAIL || !safeEqual(password, APP_PASSWORD)) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    let user = await prisma.user.findUnique({ where: { email: APP_EMAIL } });
    if (!user) {
      user = await prisma.user.create({
        data: {
          email: APP_EMAIL,
          name: APP_EMAIL,
          settings: { create: {} },
        },
      });
    }

    const token = await generateToken(user);
    return res.json({
      token,
      user: { id: user.id, email: user.email, name: user.name },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Login failed' });
  }
});

router.get('/me', authenticate, async (req: Request, res: Response) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
  const user = await prisma.user.findUnique({ where: { id: req.user.id } });
  return res.json({
    user: {
      id: req.user.id,
      email: req.user.email,
      name: user?.name ?? null,
      image: user?.image ?? null,
    },
  });
});

export default router;