import { Router, Request, Response } from 'express';
import { authenticate } from '../middleware/auth';
import { prisma, getUserTimezone } from '../lib/prisma';
import { parseMonth, getMonthStart, getMonthEnd, formatDateKey, todayKeyInTimezone } from '../lib/utils';
import type { CreateWorkEntryInput, UpdateWorkEntryInput } from '../types';

const router = Router();

router.use(authenticate);

function isValidDate(s: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const d = new Date(`${s}T00:00:00Z`);
  return !isNaN(d.getTime());
}

function isValidTime(t: string | null | undefined): boolean {
  if (t === null || t === undefined || t === '') return true;
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(t);
}

function decodeEntry(row: {
  id: string;
  workDate: Date;
  project: string;
  category: string;
  description: string;
  hours: { toString(): string };
  startTime: string | null;
  endTime: string | null;
  remarks: string | null;
  createdAt: Date;
  updatedAt: Date;
}) {
  return {
    id: row.id,
    workDate: formatDateKey(new Date(row.workDate)),
    project: row.project,
    category: row.category,
    description: row.description,
    hours: Number(row.hours),
    startTime: row.startTime,
    endTime: row.endTime,
    remarks: row.remarks,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

router.get('/', async (req: Request, res: Response) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
  try {
    const timezone = await getUserTimezone(req.user.id);
    const { month, year } = parseMonth(req.query.month as string, req.query.year as string, timezone);
    const entries = await prisma.workEntry.findMany({
      where: {
        userId: req.user.id,
        workDate: {
          gte: getMonthStart(month, year),
          lte: getMonthEnd(month, year),
        },
      },
      orderBy: [{ workDate: 'desc' }, { createdAt: 'desc' }],
    });
    const totalHours = entries.reduce((sum, e) => sum + Number(e.hours), 0);
    return res.json({
      month,
      year,
      totalHours: Number(totalHours.toFixed(2)),
      entries: entries.map(decodeEntry),
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to fetch entries' });
  }
});

router.get('/today', async (req: Request, res: Response) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
  try {
    const timezone = await getUserTimezone(req.user.id);
    const today = todayKeyInTimezone(timezone);
    const start = new Date(`${today}T00:00:00Z`);
    const end = new Date(`${today}T23:59:59.999Z`);
    const entries = await prisma.workEntry.findMany({
      where: { userId: req.user.id, workDate: { gte: start, lte: end } },
      orderBy: { createdAt: 'desc' },
    });
    const totalHours = entries.reduce((sum, e) => sum + Number(e.hours), 0);
    return res.json({
      date: today,
      totalHours: Number(totalHours.toFixed(2)),
      entries: entries.map(decodeEntry),
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to fetch today entries' });
  }
});

router.post('/', async (req: Request, res: Response) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
  try {
    const body = req.body as CreateWorkEntryInput;
    if (!body.workDate || !isValidDate(body.workDate)) {
      return res.status(400).json({ error: 'Invalid or missing date' });
    }
    if (!body.project || !body.project.trim()) {
      return res.status(400).json({ error: 'Project is required' });
    }
    if (!body.description || !body.description.trim()) {
      return res.status(400).json({ error: 'Work description is required' });
    }
    if (typeof body.hours !== 'number' || isNaN(body.hours) || body.hours <= 0 || body.hours > 24) {
      return res.status(400).json({ error: 'Hours must be greater than 0 and at most 24' });
    }
    if (!isValidTime(body.startTime) || !isValidTime(body.endTime)) {
      return res.status(400).json({ error: 'Times must use HH:mm (24-hour) format' });
    }
    if (body.startTime && body.endTime && body.startTime === body.endTime) {
      return res.status(400).json({ error: 'Start and end time must be different' });
    }
    const entry = await prisma.workEntry.create({
      data: {
        userId: req.user.id,
        workDate: new Date(`${body.workDate}T00:00:00Z`),
        project: body.project.trim(),
        category: body.category?.trim() || 'Development',
        description: body.description.trim(),
        hours: body.hours,
        startTime: body.startTime?.trim() || null,
        endTime: body.endTime?.trim() || null,
        remarks: body.remarks?.trim() || null,
      },
    });
    return res.status(201).json({ entry: decodeEntry(entry) });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to create entry' });
  }
});

function getParamId(value: string | string[]): string | null {
  return typeof value === 'string' && value ? value : null;
}

router.put('/:id', async (req: Request, res: Response) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
  try {
    const id = getParamId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid id' });
    const existing = await prisma.workEntry.findFirst({ where: { id, userId: req.user.id } });
    if (!existing) return res.status(404).json({ error: 'Entry not found' });

    const body = req.body as UpdateWorkEntryInput;
    if (body.workDate !== undefined && (!isValidDate(body.workDate) || !body.workDate)) {
      return res.status(400).json({ error: 'Invalid date' });
    }
    if (body.project !== undefined && !body.project.trim()) {
      return res.status(400).json({ error: 'Project is required' });
    }
    if (body.description !== undefined && !body.description.trim()) {
      return res.status(400).json({ error: 'Work description is required' });
    }
    if (
      body.hours !== undefined &&
      (typeof body.hours !== 'number' || isNaN(body.hours) || body.hours <= 0 || body.hours > 24)
    ) {
      return res.status(400).json({ error: 'Hours must be greater than 0 and at most 24' });
    }
    if (
      (body.startTime !== undefined || body.endTime !== undefined) &&
      (!isValidTime(body.startTime) || !isValidTime(body.endTime))
    ) {
      return res.status(400).json({ error: 'Times must use HH:mm (24-hour) format' });
    }

    const entry = await prisma.workEntry.update({
      where: { id },
      data: {
        ...(body.workDate !== undefined
          ? { workDate: new Date(`${body.workDate}T00:00:00Z`) }
          : {}),
        ...(body.project !== undefined ? { project: body.project.trim() } : {}),
        ...(body.category !== undefined ? { category: body.category.trim() } : {}),
        ...(body.description !== undefined ? { description: body.description.trim() } : {}),
        ...(body.hours !== undefined ? { hours: body.hours } : {}),
        ...(body.startTime !== undefined ? { startTime: body.startTime?.trim() || null } : {}),
        ...(body.endTime !== undefined ? { endTime: body.endTime?.trim() || null } : {}),
        ...(body.remarks !== undefined ? { remarks: body.remarks?.trim() || null } : {}),
      },
    });
    return res.json({ entry: decodeEntry(entry) });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to update entry' });
  }
});

router.delete('/:id', async (req: Request, res: Response) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
  try {
    const id = getParamId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid id' });
    const existing = await prisma.workEntry.findFirst({ where: { id, userId: req.user.id } });
    if (!existing) return res.status(404).json({ error: 'Entry not found' });
    await prisma.workEntry.delete({ where: { id } });
    return res.json({ success: true });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to delete entry' });
  }
});

router.post('/:id/duplicate', async (req: Request, res: Response) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
  try {
    const id = getParamId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid id' });
    const existing = await prisma.workEntry.findFirst({ where: { id, userId: req.user.id } });
    if (!existing) return res.status(404).json({ error: 'Entry not found' });
    const entry = await prisma.workEntry.create({
      data: {
        userId: req.user.id,
        workDate: existing.workDate,
        project: existing.project,
        category: existing.category,
        description: existing.description,
        hours: existing.hours,
        startTime: existing.startTime,
        endTime: existing.endTime,
        remarks: existing.remarks,
      },
    });
    return res.status(201).json({ entry: decodeEntry(entry) });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to duplicate entry' });
  }
});

export default router;
