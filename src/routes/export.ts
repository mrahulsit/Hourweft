import { Router, Request, Response } from 'express';
import { authenticate } from '../middleware/auth';
import { prisma, getUserTimezone } from '../lib/prisma';
import { parseMonth, getMonthStart, getMonthEnd } from '../lib/utils';
import { buildExcelBuffer } from '../lib/excel';
import { buildPdfBuffer } from '../lib/pdf';

const router = Router();

router.use(authenticate);

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

function parseCustomRange(startDate?: string, endDate?: string): { start: Date; end: Date } | null {
  if (!startDate || !endDate) return null;
  const start = new Date(`${startDate}T00:00:00.000Z`);
  const end = new Date(`${endDate}T23:59:59.999Z`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || start > end) return null;
  return { start, end };
}

function formatRangeLabel(start: Date, end: Date): string {
  const fmt = (d: Date) => `${MONTH_NAMES[d.getUTCMonth()].slice(0, 3)} ${d.getUTCDate()}, ${d.getUTCFullYear()}`;
  return `${fmt(start)} - ${fmt(end)}`;
}

async function getRangeEntries(req: Request, userId: string, timezone: string) {
  const custom = parseCustomRange(req.query.startDate as string, req.query.endDate as string);
  const { month, year } = parseMonth(req.query.month as string, req.query.year as string, timezone);
  const range = custom ?? { start: getMonthStart(month, year), end: getMonthEnd(month, year) };

  const entries = await prisma.workEntry.findMany({
    where: {
      userId,
      workDate: { gte: range.start, lte: range.end },
    },
    orderBy: { workDate: 'asc' },
  });

  const label = custom ? formatRangeLabel(range.start, range.end) : `${MONTH_NAMES[month - 1]} ${year}`;

  return { range, entries, label };
}

router.get('/excel', async (req: Request, res: Response) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
  try {
    const timezone = await getUserTimezone(req.user.id);
    const { range, entries } = await getRangeEntries(req, req.user.id, timezone);
    const buffer = await buildExcelBuffer(
      entries.map((e) => ({
        id: e.id,
        workDate: new Date(e.workDate),
        project: e.project,
        category: e.category,
        description: e.description,
        hours: Number(e.hours),
        remarks: e.remarks,
      }))
    );
    const filename = `hourweft-${range.start.toISOString().slice(0, 10)}_${range.end.toISOString().slice(0, 10)}.xlsx`;
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    return res.send(buffer);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to export Excel' });
  }
});

router.get('/pdf', async (req: Request, res: Response) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
  try {
    const settings = await prisma.userSettings.findUnique({ where: { userId: req.user.id } });
    const { range, entries, label } = await getRangeEntries(req, req.user.id, settings?.timezone || 'Asia/Kolkata');
    const employeeName = settings?.employeeName || req.user.name || '';
    const buffer = buildPdfBuffer(
      label,
      employeeName,
      entries.map((e) => ({
        id: e.id,
        workDate: new Date(e.workDate),
        description: e.description,
        hours: Number(e.hours),
        remarks: e.remarks,
      }))
    );
    const filename = `hourweft-${range.start.toISOString().slice(0, 10)}_${range.end.toISOString().slice(0, 10)}.pdf`;
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    return res.send(buffer);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to export PDF' });
  }
});

export default router;
