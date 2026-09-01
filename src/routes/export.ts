import { Router, Request, Response } from 'express';
import { authenticate } from '../middleware/auth';
import { prisma } from '../lib/prisma';
import { parseMonth, getMonthStart, getMonthEnd, formatDateKey } from '../lib/utils';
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

async function getMonthEntries(req: Request, userId: string) {
  const { month, year } = parseMonth(req.query.month as string, req.query.year as string);
  const entries = await prisma.workEntry.findMany({
    where: {
      userId,
      workDate: { gte: getMonthStart(month, year), lte: getMonthEnd(month, year) },
    },
    orderBy: { workDate: 'asc' },
  });
  return { month, year, entries };
}

router.get('/excel', async (req: Request, res: Response) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
  try {
    const { month, year, entries } = await getMonthEntries(req, req.user.id);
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
    const monthName = MONTH_NAMES[month - 1];
    const filename = `worklog-${year}-${String(month).padStart(2, '0')}.xlsx`;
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
    const { month, year, entries } = await getMonthEntries(req, req.user.id);
    const settings = await prisma.userSettings.findUnique({ where: { userId: req.user.id } });
    const employeeName = settings?.employeeName || req.user.name || '';
    const buffer = buildPdfBuffer(
      month,
      year,
      employeeName,
      entries.map((e) => ({
        id: e.id,
        workDate: new Date(e.workDate),
        description: e.description,
        hours: Number(e.hours),
        remarks: e.remarks,
      }))
    );
    const filename = `worklog-${year}-${String(month).padStart(2, '0')}.pdf`;
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    return res.send(buffer);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to export PDF' });
  }
});

export default router;
