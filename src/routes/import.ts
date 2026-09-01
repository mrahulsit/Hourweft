import { Router, Request, Response } from 'express';
import multer from 'multer';
import { authenticate } from '../middleware/auth';
import { prisma } from '../lib/prisma';
import { parseTimesheetFile } from '../lib/import-parse';

const router = Router();

router.use(authenticate);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
});

function isValidDate(s: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const d = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(d.getTime());
}

router.post('/parse', upload.single('file'), async (req: Request, res: Response) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
  try {
    const file = req.file;
    if (!file) return res.status(400).json({ error: 'No file uploaded' });

    const result = await parseTimesheetFile(file.buffer, file.mimetype, file.originalname);
    return res.json(result);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to parse file' });
  }
});

interface ImportRowInput {
  workDate: string;
  project: string;
  category: string;
  description: string;
  hours: number;
}

router.post('/commit', async (req: Request, res: Response) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
  try {
    const body = req.body as { rows?: ImportRowInput[]; skipDuplicates?: boolean };
    const rows = Array.isArray(body.rows) ? body.rows : [];
    if (rows.length === 0) {
      return res.status(400).json({ error: 'No rows to import' });
    }
    if (rows.length > 1000) {
      return res.status(400).json({ error: 'Too many rows in a single import (max 1000)' });
    }

    const errors: { index: number; error: string }[] = [];
    const valid: ImportRowInput[] = [];

    rows.forEach((row, index) => {
      if (!row.workDate || !isValidDate(row.workDate)) {
        errors.push({ index, error: 'Invalid or missing date' });
        return;
      }
      if (!row.project || !row.project.trim()) {
        errors.push({ index, error: 'Project is required' });
        return;
      }
      if (!row.description || !row.description.trim()) {
        errors.push({ index, error: 'Description is required' });
        return;
      }
      if (typeof row.hours !== 'number' || Number.isNaN(row.hours) || row.hours <= 0 || row.hours > 24) {
        errors.push({ index, error: 'Hours must be greater than 0 and at most 24' });
        return;
      }
      valid.push(row);
    });

    const existing = await prisma.workEntry.findMany({
      where: {
        userId: req.user.id,
        workDate: {
          in: valid.map((r) => new Date(`${r.workDate}T00:00:00Z`)),
        },
      },
      select: { workDate: true },
    });
    const existingDates = new Set(existing.map((e) => e.workDate.toISOString().slice(0, 10)));

    const toCreate = valid.filter((r) => !existingDates.has(r.workDate));
    const skippedDuplicates = valid.length - toCreate.length;

    if (toCreate.length === 0) {
      return res.json({
        created: 0,
        skippedDuplicates,
        errors,
      });
    }

    const result = await prisma.workEntry.createMany({
      data: toCreate.map((row) => ({
        userId: req.user!.id,
        workDate: new Date(`${row.workDate}T00:00:00Z`),
        project: row.project.trim(),
        category: row.category?.trim() || 'Other',
        description: row.description.trim(),
        hours: row.hours,
      })),
    });

    return res.status(201).json({
      created: result.count,
      skippedDuplicates,
      errors,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to import entries' });
  }
});

export default router;
