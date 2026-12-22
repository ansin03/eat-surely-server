import { Router, Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticate, AuthRequest } from '../middleware/auth.js';
import { wrap } from '../middleware/wrap.js';

const router = Router();
const prisma = new PrismaClient();

// GET /api/allergens
router.get('/', authenticate, wrap(async (req: AuthRequest, res: Response) => {
  const allergens = await prisma.allergen.findMany({ where: { userId: req.userId } });
  res.json(allergens);
}));

const VALID_SEVERITIES = new Set(['fatal', 'intolerance', 'mild']);

// PUT /api/allergens — replace all allergens for user
router.put('/', authenticate, async (req: AuthRequest, res: Response, next: NextFunction) => {
  const { allergens } = req.body;
  if (!Array.isArray(allergens)) { res.status(400).json({ error: 'allergens must be an array.' }); return; }
  if (allergens.length > 100) { res.status(400).json({ error: 'Too many allergens (max 100).' }); return; }

  for (let i = 0; i < allergens.length; i++) {
    const a = allergens[i];
    if (typeof a?.name !== 'string' || a.name.trim().length === 0 || a.name.length > 100 || /[\u0000-\u001f]/.test(a.name)) {
      res.status(400).json({ error: `allergens[${i}].name must be a non-empty string (max 100 chars).` }); return;
    }
    if (typeof a.enabled !== 'boolean') {
      res.status(400).json({ error: `allergens[${i}].enabled must be a boolean.` }); return;
    }
    if (!VALID_SEVERITIES.has(a.severity)) {
      res.status(400).json({ error: `allergens[${i}].severity must be one of: fatal, intolerance, mild.` }); return;
    }
  }

  // One transaction: if saving the new list fails, the old one is kept.
  try {
    const where = { userId: req.userId };
    // Locking the user row makes overlapping saves wait their turn. Without it,
    // two quick saves can each miss the other's rows and leave duplicates.
    const [, , , , updated] = await prisma.$transaction([
      prisma.$executeRaw`SELECT 1 FROM "User" WHERE id = ${req.userId} FOR UPDATE`,
      prisma.allergen.deleteMany({ where }),
      prisma.allergen.createMany({
        data: allergens.map((a: any) => ({
          name:     a.name.trim(),
          enabled:  a.enabled,
          severity: a.severity,
          emoji:    typeof a.emoji === 'string' ? a.emoji.slice(0, 10) : '⚠️',
          userId:   req.userId!,
        })),
      }),
      // Someone with a saved list has finished setup. Recording it here means
      // setup can't run again later and replace the list.
      prisma.user.updateMany({ where: { id: allergens.length > 0 ? req.userId : '' }, data: { hasOnboarded: true } }),
      prisma.allergen.findMany({ where }),
    ]);
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

export default router;
