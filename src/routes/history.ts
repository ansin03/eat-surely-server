import { Router, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { wrap } from '../middleware/wrap.js';
import { authenticate, AuthRequest } from '../middleware/auth.js';

const router = Router();
const prisma = new PrismaClient();

// Which allergens a scan looked for is kept inside the nutritionalInfo JSON, so
// no database change is needed. The app needs it to know what an old "safe" covers.
const pack = (info: any, checked: unknown) =>
  Array.isArray(checked) ? { ...(info && typeof info === 'object' ? info : {}), _checkedAllergens: checked.filter(c => typeof c === 'string') } : info ?? undefined;
function unpack(stored: any) {
  if (!stored || typeof stored !== 'object') return { nutritionalInfo: undefined, checkedAllergens: undefined };
  const { _checkedAllergens, ...info } = stored;
  return { nutritionalInfo: Object.keys(info).length > 0 ? info : undefined, checkedAllergens: _checkedAllergens };
}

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
    ...unpack(s.nutritionalInfo),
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
      nutritionalInfo:  pack(b.nutritionalInfo, b.checkedAllergens),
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
