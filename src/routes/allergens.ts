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

/** Same names, switches and severities, in any order. */
const fingerprint = (list: any[]) =>
  JSON.stringify(list.map(a => [String(a?.name).trim(), a?.enabled, a?.severity].join('|')).sort());

const VALID_SEVERITIES = new Set(['fatal', 'intolerance', 'mild']);

// PUT /api/allergens — replace all allergens for user
router.put('/', authenticate, async (req: AuthRequest, res: Response, next: NextFunction) => {
  // `replaces` is the list the app last saw. Older app versions don't send it.
  const { allergens, replaces } = req.body;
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
    const updated = await prisma.$transaction(async tx => {
      // Locking the user row makes overlapping saves wait their turn. Without it,
      // two quick saves can each miss the other's rows and leave duplicates.
      await tx.$executeRaw`SELECT 1 FROM "User" WHERE id = ${req.userId} FOR UPDATE`;
      const where = { userId: req.userId };
      // Refuse a save made from an outdated list: it would undo a newer change.
      if (Array.isArray(replaces) && fingerprint(await tx.allergen.findMany({ where })) !== fingerprint(replaces)) return null;
      await tx.allergen.deleteMany({ where });
      await tx.allergen.createMany({
        data: allergens.map((a: any) => ({
          name:     a.name.trim(),
          enabled:  a.enabled,
          severity: a.severity,
          emoji:    typeof a.emoji === 'string' ? a.emoji.slice(0, 10) : '⚠️',
          userId:   req.userId!,
        })),
      });
      // Someone with a saved list has finished setup. Recording it here means
      // setup can't run again later and replace the list.
      if (allergens.length > 0) await tx.user.updateMany({ where: { id: req.userId }, data: { hasOnboarded: true } });
      return tx.allergen.findMany({ where });
    });
    if (updated === null) { res.status(409).json({ error: 'Your list was changed somewhere else.' }); return; }
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

export default router;
