import { Router, Request, Response } from 'express';
import { authenticate } from '../middleware/auth';
import { prisma, getUserTimezone } from '../lib/prisma';
import {
  parseMonth,
  getMonthStart,
  getMonthEnd,
  computeMissingWeekdays,
  formatDateKey,
  getDaysInMonth,
} from '../lib/utils';

const router = Router();

router.use(authenticate);

router.get('/', async (req: Request, res: Response) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
  try {
    const timezone = await getUserTimezone(req.user.id);
    const { month, year } = parseMonth(req.query.month as string, req.query.year as string, timezone);
    const start = getMonthStart(month, year);
    const end = getMonthEnd(month, year);

    const entries = await prisma.workEntry.findMany({
      where: {
        userId: req.user.id,
        workDate: { gte: start, lte: end },
      },
      select: {
        hours: true,
        workDate: true,
      },
    });

    const totalHours = entries.reduce((sum, e) => sum + Number(e.hours), 0);

    const daysWithEntries = new Set(
      entries.map((e) => formatDateKey(new Date(e.workDate)))
    );

    const missingWeekdays = computeMissingWeekdays(month, year, daysWithEntries).map((d) =>
      formatDateKey(d)
    );

    const daysInMonth = getDaysInMonth(month, year);

    return res.json({
      month,
      year,
      daysInMonth,
      totalHours: Number(totalHours.toFixed(2)),
      daysLogged: daysWithEntries.size,
      entryCount: entries.length,
      missingWeekdays,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to fetch dashboard' });
  }
});

export default router;
