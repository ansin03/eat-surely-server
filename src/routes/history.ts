import { Router, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { wrap } from '../middleware/wrap.js';
import { authenticate, AuthRequest } from '../middleware/auth.js';

const router = Router();
const prisma = new PrismaClient();

// GET /api/history
router.get('/', authenticate, wrap(async (req: AuthRequest, res: Response) => {
  const scans = await prisma.scan.findMany({
    where:   { userId: req.userId },
    orderBy: { createdAt: 'desc' },
    take:    50,
  });
  // reshape to match frontend HistoryItem shape
  res.json(scans.map(s => ({
    id:               s.id,
    profileId:        s.userId,
    productName:      s.productName ?? undefined,
    barcode:          s.barcode ?? undefined,
    ingredients:      s.ingredients,
    detectedAllergens: s.detectedAllergens,
    traceAllergens:   s.traceAllergens,
    originalLanguage: s.originalLanguage,
    translation:      s.translation ?? undefined,
    safetyRating:     s.safetyRating as 'safe' | 'warning' | 'danger',
    nutritionalInfo:  s.nutritionalInfo ?? undefined,
    imageUrl:         s.imageUrl ?? undefined,
    timestamp:        s.createdAt.getTime(),
  })));
}));

// POST /api/history
router.post('/', authenticate, wrap(async (req: AuthRequest, res: Response) => {
  const b = req.body;
  const scan = await prisma.scan.create({
    data: {
      userId:           req.userId!,
      productName:      b.productName,
      barcode:          b.barcode,
      ingredients:      b.ingredients ?? [],
      detectedAllergens: b.detectedAllergens ?? [],
      traceAllergens:   b.traceAllergens ?? [],
      originalLanguage: b.originalLanguage ?? 'English',
      translation:      b.translation,
      safetyRating:     b.safetyRating,
      nutritionalInfo:  b.nutritionalInfo,
      imageUrl:         b.imageUrl,
    },
  });
  res.json({ id: scan.id });
}));

// DELETE /api/history
router.delete('/', authenticate, wrap(async (req: AuthRequest, res: Response) => {
  await prisma.scan.deleteMany({ where: { userId: req.userId } });
  res.json({ ok: true });
}));

export default router;
