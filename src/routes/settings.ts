import { Router, Request, Response } from 'express';
import { authenticate } from '../middleware/auth';
import { prisma } from '../lib/prisma';
import { timezoneList } from '../lib/utils';

const router = Router();

router.use(authenticate);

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
      settings: {
        employeeName: settings.employeeName,
        defaultProject: settings.defaultProject,
        timezone: settings.timezone,
        standardHours: Number(settings.standardHours),
      },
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

    const existing = await prisma.userSettings.findUnique({ where: { userId: req.user.id } });
    if (!existing) {
      await prisma.userSettings.create({
        data: {
          userId: req.user.id,
          employeeName: body.employeeName ?? '',
          defaultProject: body.defaultProject ?? '',
          timezone: body.timezone ?? 'Asia/Kolkata',
          standardHours: body.standardHours ?? 8,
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
        },
      });
    }

    const settings = await prisma.userSettings.findUnique({ where: { userId: req.user.id } });
    return res.json({
      settings: {
        employeeName: settings?.employeeName ?? '',
        defaultProject: settings?.defaultProject ?? '',
        timezone: settings?.timezone ?? 'Asia/Kolkata',
        standardHours: Number(settings?.standardHours ?? 8),
      },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to update settings' });
  }
});

export default router;
