import { Router, Request, Response } from 'express';
import { authenticate, generateToken } from '../middleware/auth';
import { prisma } from '../lib/prisma';

const router = Router();

const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID || '';
const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET || '';
const ALLOWED_EMAIL = process.env.ALLOWED_EMAIL || '';
const GOOGLE_CALLBACK_URL = process.env.GOOGLE_CALLBACK_URL || 'http://localhost:5000/api/auth/google/callback';
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:3000';

function getGoogleAuthUrl(): string {
  const scopes = ['https://www.googleapis.com/auth/userinfo.profile', 'https://www.googleapis.com/auth/userinfo.email'];
  const params = new URLSearchParams({
    client_id: GOOGLE_CLIENT_ID,
    redirect_uri: GOOGLE_CALLBACK_URL,
    response_type: 'code',
    scope: scopes.join(' '),
    access_type: 'online',
    prompt: 'select_account',
  });
  return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
}

async function getGoogleAccessToken(code: string): Promise<string | null> {
  if (!GOOGLE_CLIENT_ID || !GOOGLE_CLIENT_SECRET) {
    throw new Error('Google OAuth is not configured');
  }
  const url = 'https://oauth2.googleapis.com/token';
  const body = new URLSearchParams({
    code,
    client_id: GOOGLE_CLIENT_ID,
    client_secret: GOOGLE_CLIENT_SECRET,
    redirect_uri: GOOGLE_CALLBACK_URL,
    grant_type: 'authorization_code',
  });
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: body.toString(),
  });
  if (!res.ok) return null;
  const data = (await res.json()) as { access_token?: string };
  return data.access_token ?? null;
}

async function getGoogleUser(accessToken: string): Promise<{ email: string; name: string; picture: string } | null> {
  const res = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) return null;
  return (await res.json()) as { email: string; name: string; picture: string };
}

router.get('/google', (_req: Request, res: Response) => {
  if (!GOOGLE_CLIENT_ID || !GOOGLE_CLIENT_SECRET) {
    return res.status(500).send('Google OAuth is not configured on the server.');
  }
  return res.redirect(getGoogleAuthUrl());
});

router.get('/google/callback', async (req: Request, res: Response) => {
  try {
    const { code, error } = req.query as { code?: string; error?: string };
    const fail = (msg: string) =>
      res.redirect(`${FRONTEND_URL}/login?error=${encodeURIComponent(msg)}`);

    if (error) return fail('Google sign-in was cancelled or failed.');
    if (!code) return fail('Google sign-in failed: missing code.');

    const accessToken = await getGoogleAccessToken(code);
    if (!accessToken) return fail('Google sign-in failed: unable to exchange code.');

    const googleUser = await getGoogleUser(accessToken);
    if (!googleUser || !googleUser.email) return fail('Google sign-in failed: unable to fetch profile.');

    if (!ALLOWED_EMAIL) {
      return res.status(500).send('ALLOWED_EMAIL is not configured on the server.');
    }
    if (googleUser.email.toLowerCase() !== ALLOWED_EMAIL.toLowerCase()) {
      return fail(`The email ${googleUser.email} is not authorized to use this application.`);
    }

    let user = await prisma.user.findUnique({ where: { email: googleUser.email.toLowerCase() } });
    if (!user) {
      user = await prisma.user.create({
        data: {
          email: googleUser.email.toLowerCase(),
          name: googleUser.name || googleUser.email,
          image: googleUser.picture,
          settings: { create: {} },
        },
      });
    } else {
      user = await prisma.user.update({
        where: { id: user.id },
        data: {
          name: googleUser.name || user.name,
          image: googleUser.picture || user.image,
        },
      });
    }

    const token = await generateToken(user);
    return res.redirect(`${FRONTEND_URL}/auth/callback#token=${encodeURIComponent(token)}`);
  } catch (err) {
    console.error(err);
    return res.status(500).send('Google sign-in failed.');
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