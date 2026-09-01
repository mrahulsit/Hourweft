import { Router, Request, Response } from 'express';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { authenticate, generateToken } from '../middleware/auth';
import { prisma } from '../lib/prisma';

const router = Router();

const JWT_SECRET = process.env.JWT_SECRET || 'dev-only-secret-change-me';
const APP_EMAIL = (process.env.APP_EMAIL || '').trim().toLowerCase();
const APP_PASSWORD = process.env.APP_PASSWORD || '';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_IMAGE_CHARS = 2_000_000;

function safeEqual(a: string, b: string): boolean {
  const ba = Buffer.from(String(a));
  const bb = Buffer.from(String(b));
  return ba.length === bb.length && crypto.timingSafeEqual(ba, bb);
}

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password: string, stored: string): boolean {
  const [salt, hash] = stored.split(':');
  if (!salt || !hash) return false;
  const candidate = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(hash, 'hex');
  return candidate.length === expected.length && crypto.timingSafeEqual(candidate, expected);
}

function validateImage(image?: unknown): string | null {
  if (image === undefined || image === null || image === '') return null;
  if (typeof image !== 'string' || !image.startsWith('data:image/')) {
    throw new Error('invalid image');
  }
  if (image.length > MAX_IMAGE_CHARS) {
    throw new Error('image too large');
  }
  return image;
}

function publicUser(user: { id: string; email: string; name: string | null; image: string | null }) {
  return { id: user.id, email: user.email, name: user.name, image: user.image };
}

function meUser(user: {
  id: string;
  email: string;
  name: string | null;
  image: string | null;
  securityQuestion: string | null;
  createdAt: Date;
}) {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    image: user.image,
    securityQuestion: user.securityQuestion,
    createdAt: user.createdAt.toISOString(),
  };
}

router.post('/register', async (req: Request, res: Response) => {
  try {
    const body = req.body ?? {};
    const email = String(body.email ?? '').trim().toLowerCase();
    const password = String(body.password ?? '');
    const name = body.name ? String(body.name).trim().slice(0, 100) : null;
    const securityQuestion = String(body.securityQuestion ?? '').trim();
    const securityAnswer = String(body.securityAnswer ?? '').trim();
    let image: string | null = null;

    if (!email || !EMAIL_RE.test(email)) {
      return res.status(400).json({ error: 'Enter a valid email address' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }
    if (!securityQuestion || securityQuestion.length < 3) {
      return res.status(400).json({ error: 'Choose a security question' });
    }
    if (!securityAnswer || securityAnswer.length < 2) {
      return res.status(400).json({ error: 'Security answer must be at least 2 characters' });
    }
    try {
      image = validateImage(body.image);
    } catch {
      return res.status(400).json({ error: 'Profile image is invalid or too large' });
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists' });
    }

    const user = await prisma.user.create({
      data: {
        email,
        name: name || email.split('@')[0],
        image,
        passwordHash: hashPassword(password),
        securityQuestion,
        securityAnswerHash: hashPassword(securityAnswer.toLowerCase()),
        settings: { create: {} },
      },
    });

    const token = await generateToken(user);
    return res.status(201).json({ token, user: publicUser(user) });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Registration failed' });
  }
});

router.post('/login', async (req: Request, res: Response) => {
  try {
    const { email, password } = (req.body ?? {}) as { email?: string; password?: string };

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const normalized = email.trim().toLowerCase();
    let user = await prisma.user.findUnique({ where: { email: normalized } });

    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    if (!user.passwordHash) {
      if (APP_EMAIL === normalized && APP_PASSWORD && safeEqual(password, APP_PASSWORD)) {
        user = await prisma.user.update({
          where: { id: user.id },
          data: { passwordHash: hashPassword(password) },
        });
      } else {
        return res.status(401).json({ error: 'Invalid email or password' });
      }
    } else if (!verifyPassword(password, user.passwordHash)) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const token = await generateToken(user);
    return res.json({ token, user: publicUser(user) });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Login failed' });
  }
});

router.post('/forgot-password', async (req: Request, res: Response) => {
  try {
    const { email } = (req.body ?? {}) as { email?: string };
    const normalized = String(email ?? '').trim().toLowerCase();
    if (!normalized || !EMAIL_RE.test(normalized)) {
      return res.status(400).json({ error: 'Enter a valid email address' });
    }

    const user = await prisma.user.findUnique({ where: { email: normalized } });
    if (!user || !user.securityQuestion) {
      return res.status(404).json({ error: 'No account found for this email' });
    }

    return res.json({ question: user.securityQuestion });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to load security question' });
  }
});

router.post('/forgot-password/verify', async (req: Request, res: Response) => {
  try {
    const { email, answer } = (req.body ?? {}) as { email?: string; answer?: string };
    const normalized = String(email ?? '').trim().toLowerCase();
    const normalizedAnswer = String(answer ?? '').trim().toLowerCase();

    if (!normalized || !normalizedAnswer) {
      return res.status(400).json({ error: 'Email and security answer are required' });
    }

    const user = await prisma.user.findUnique({ where: { email: normalized } });
    if (!user || !user.securityAnswerHash || !verifyPassword(normalizedAnswer, user.securityAnswerHash)) {
      return res.status(403).json({ error: 'Incorrect security answer' });
    }

    const resetToken = jwt.sign({ purpose: 'password-reset', email: normalized }, JWT_SECRET, {
      expiresIn: '15m',
    });
    return res.json({ resetToken });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to verify security answer' });
  }
});

router.post('/reset-password', async (req: Request, res: Response) => {
  try {
    const { email, resetToken, password } = (req.body ?? {}) as {
      email?: string;
      resetToken?: string;
      password?: string;
    };
    const normalized = String(email ?? '').trim().toLowerCase();

    if (!resetToken) {
      return res.status(400).json({ error: 'Password reset session is required' });
    }
    if (!password || password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }
    if (!normalized || !EMAIL_RE.test(normalized)) {
      return res.status(400).json({ error: 'Enter a valid email address' });
    }

    let payload: { purpose?: string; email?: string };
    try {
      payload = jwt.verify(resetToken, JWT_SECRET) as { purpose?: string; email?: string };
    } catch {
      return res.status(403).json({ error: 'This reset link has expired. Try again.' });
    }
    if (payload.purpose !== 'password-reset' || payload.email !== normalized) {
      return res.status(403).json({ error: 'Invalid password reset session' });
    }

    const user = await prisma.user.findUnique({ where: { email: normalized } });
    if (!user) {
      return res.status(404).json({ error: 'No account found for this email' });
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash: hashPassword(password) },
    });

    return res.json({ success: true });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to reset password' });
  }
});

router.get('/me', authenticate, async (req: Request, res: Response) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
  const user = await prisma.user.findUnique({ where: { id: req.user.id } });
  if (!user) return res.status(404).json({ error: 'Account not found' });
  return res.json({ user: meUser(user) });
});

router.put('/me', authenticate, async (req: Request, res: Response) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
  try {
    const body = req.body ?? {};
    const data: { name?: string | null; image?: string | null } = {};
    if (body.name !== undefined) {
      const name = String(body.name).trim().slice(0, 100);
      data.name = name || null;
    }
    if (body.image !== undefined) {
      try {
        data.image = validateImage(body.image);
      } catch {
        return res.status(400).json({ error: 'Profile image is invalid or too large' });
      }
    }
    const user = await prisma.user.update({ where: { id: req.user.id }, data });
    return res.json({ user: meUser(user) });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to update profile' });
  }
});

router.put('/password', authenticate, async (req: Request, res: Response) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
  try {
    const { currentPassword, newPassword } = (req.body ?? {}) as {
      currentPassword?: string;
      newPassword?: string;
    };

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: 'Current and new password are required' });
    }
    if (newPassword.length < 6) {
      return res.status(400).json({ error: 'New password must be at least 6 characters' });
    }
    if (newPassword === currentPassword) {
      return res.status(400).json({ error: 'New password must be different from the current one' });
    }

    const user = await prisma.user.findUnique({ where: { id: req.user.id } });
    if (!user) return res.status(404).json({ error: 'Account not found' });

    let valid = false;
    if (!user.passwordHash) {
      valid = APP_EMAIL === req.user.email && APP_PASSWORD !== '' && safeEqual(currentPassword, APP_PASSWORD);
    } else {
      valid = verifyPassword(currentPassword, user.passwordHash);
    }
    if (!valid) {
      return res.status(403).json({ error: 'Current password is incorrect' });
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash: hashPassword(newPassword) },
    });
    return res.json({ success: true });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to change password' });
  }
});

router.put('/avatar', authenticate, async (req: Request, res: Response) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
  try {
    const { image } = (req.body ?? {}) as { image?: string };
    let nextImage: string | null;
    try {
      nextImage = validateImage(image);
    } catch {
      return res.status(400).json({ error: 'Profile image is invalid or too large' });
    }
    await prisma.user.update({ where: { id: req.user.id }, data: { image: nextImage } });
    return res.json({ success: true, image: nextImage });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to update profile image' });
  }
});

export default router;