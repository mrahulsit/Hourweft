import { Router, Request, Response } from 'express';
import { authenticate } from '../middleware/auth';
import { prisma } from '../lib/prisma';

const router = Router();

router.use(authenticate);

router.get('/', async (req: Request, res: Response) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
  try {
    const { q } = req.query as { q?: string };
    const where: Record<string, unknown> = { userId: req.user.id };
    if (q && q.trim()) {
      where.project = { contains: q.trim(), mode: 'insensitive' };
    }
    const rows = await prisma.workEntry.findMany({
      where,
      distinct: ['project'],
      select: { project: true },
      orderBy: { project: 'asc' },
    });
    const projects = rows.map((r) => r.project);
    const settings = await prisma.userSettings.findUnique({ where: { userId: req.user.id } });
    const defaults = settings?.defaultProject ? [settings.defaultProject] : [];
    const merged = [...new Set([...defaults, ...projects])];
    return res.json({ projects: merged });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to fetch projects' });
  }
});

export default router;
