import { Router, Request, Response } from 'express';
import { authenticate } from '../middleware/auth';
import { prisma } from '../lib/prisma';
import { timezoneList } from '../lib/utils';

const VALID_THEMES = ['light', 'dark', 'system'];

const router = Router();

router.use(authenticate);

function responseSettings(settings: {
  employeeName: string;
  defaultProject: string;
  timezone: string;
  standardHours: import('@prisma/client').Prisma.Decimal | number;
  theme: string;
}) {
  return {
    employeeName: settings.employeeName,
    defaultProject: settings.defaultProject,
    timezone: settings.timezone,
    standardHours: Number(settings.standardHours),
    theme: settings.theme,
  };
}

router.get('/', async (req: Request, res: Response) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
  try {
    let settings = await prisma.userSettings.findUnique({ where: { userId: req.user.id } });
    if (!settings) {
      settings = await prisma.userSettings.create({
        data: {
          userId: req.user.id,
        },
      });
    }
    return res.json({
      settings: responseSettings(settings),
      timezones: timezoneList(),
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to fetch settings' });
  }
});

router.put('/', async (req: Request, res: Response) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
  try {
    const body = req.body as {
      employeeName?: string;
      defaultProject?: string;
      timezone?: string;
      standardHours?: number;
      theme?: string;
    };

    if (body.standardHours !== undefined) {
      const h = Number(body.standardHours);
      if (isNaN(h) || h <= 0 || h > 24) {
        return res.status(400).json({ error: 'Standard daily hours must be greater than 0 and at most 24' });
      }
    }
    if (body.timezone !== undefined && body.timezone && !timezoneList().includes(body.timezone)) {
      return res.status(400).json({ error: 'Invalid timezone' });
    }
    if (body.theme !== undefined && !VALID_THEMES.includes(body.theme)) {
      return res.status(400).json({ error: 'Invalid theme' });
    }

    const existing = await prisma.userSettings.findUnique({ where: { userId: req.user.id } });
    if (!existing) {
      await prisma.userSettings.create({
        data: {
          userId: req.user.id,
          employeeName: body.employeeName ?? '',
          defaultProject: body.defaultProject ?? '',
          timezone: body.timezone ?? 'Asia/Kolkata',
          standardHours: body.standardHours ?? 8,
          theme: body.theme ?? 'system',
        },
      });
    } else {
      await prisma.userSettings.update({
        where: { id: existing.id },
        data: {
          ...(body.employeeName !== undefined ? { employeeName: body.employeeName } : {}),
          ...(body.defaultProject !== undefined ? { defaultProject: body.defaultProject } : {}),
          ...(body.timezone !== undefined ? { timezone: body.timezone } : {}),
          ...(body.standardHours !== undefined ? { standardHours: body.standardHours } : {}),
          ...(body.theme !== undefined ? { theme: body.theme } : {}),
        },
      });
    }

    const settings = await prisma.userSettings.findUnique({ where: { userId: req.user.id } });
    if (!settings) {
      return res.status(404).json({ error: 'Settings not found' });
    }
    return res.json({ settings: responseSettings(settings) });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to update settings' });
  }
});

export default router;
