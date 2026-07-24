import { Router, Request, Response } from 'express';
import rateLimit, { ipKeyGenerator } from 'express-rate-limit';

const router = Router();

const analyzeLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 10,
  keyGenerator: (req) => ipKeyGenerator(req.ip ?? ''),
  message: { error: 'Too many scan requests. Please wait a moment and try again.' },
  standardHeaders: true,
  legacyHeaders: false,
});

// Comprehensive synonym map: canonical allergen name (lowercase) → known variants/derivatives
const ALLERGEN_SYNONYMS: Record<string, string[]> = {
  'dairy':      ['milk', 'milks', 'whole milk', 'skim milk', 'milk solids', 'milk powder', 'milk protein',
                 'milk protein concentrate', 'milk protein isolate', 'skim milk powder', 'dry milk',
                 'casein', 'caseinate', 'sodium caseinate', 'calcium caseinate', 'whey', 'whey powder',
                 'whey protein', 'whey protein concentrate', 'whey protein isolate', 'sweet whey',
                 'lactose', 'lactalbumin', 'lactoglobulin', 'butter', 'buttermilk',
                 'butterfat', 'cream', 'ghee', 'cheese', 'curds', 'yogurt', 'yoghurt', 'kefir',
                 'lactulose', 'nougat', 'recaldent', 'nisin'],
  'peanuts':    ['peanut', 'peanuts', 'groundnut', 'groundnuts', 'ground nut', 'ground nuts',
                 'arachis oil', 'monkey nuts', 'beer nuts', 'mixed nuts', 'peanut butter',
                 'peanut flour', 'peanut oil', 'peanut protein', 'peanut extract',
                 'defatted peanut flour', 'roasted peanuts', 'dry roasted peanuts'],
  'gluten':     ['wheat', 'wheat flour', 'wheat starch', 'wheat protein', 'wheat germ', 'wheat bran',
                 'spelt', 'kamut', 'einkorn', 'emmer', 'farro', 'durum', 'semolina', 'triticale',
                 'rye', 'barley', 'barley malt', 'malt', 'malt extract', 'malt vinegar',
                 'oats', 'oat flour', 'triticum', 'hordeum', 'secale', 'avena', 'bulgur', 'couscous',
                 'seitan', 'fu', 'mir'],
  'eggs':       ['egg', 'egg white', 'egg yolk', 'egg powder', 'egg solids', 'dried egg',
                 'albumin', 'albumen', 'globulin', 'lysozyme', 'mayonnaise', 'meringue',
                 'ovalbumin', 'ovomucin', 'ovomucoid', 'ovovitellin', 'silici albuminate',
                 'livetin', 'vitellin', 'e1105'],
  'soy':        ['soya', 'soybean', 'soy bean', 'soy protein', 'soy flour', 'soy milk',
                 'soy sauce', 'shoyu', 'tamari', 'miso', 'tempeh', 'tofu', 'edamame',
                 'textured vegetable protein', 'tvp', 'hydrolyzed soy protein', 'kinako',
                 'okara', 'soy lecithin', 'e322'],
  'tree nuts':  ['almond', 'almonds', 'cashew', 'cashews', 'walnut', 'walnuts', 'pecan', 'pecans',
                 'pistachio', 'pistachios', 'brazil nut', 'brazil nuts', 'hazelnut', 'hazelnuts',
                 'macadamia', 'macadamia nut', 'pine nut', 'pine nuts', 'chestnut', 'chestnuts',
                 'hickory nut', 'beechnut', 'coconut', 'shea nut', 'praline', 'marzipan',
                 'gianduja', 'nougat', 'nut oil', 'nut extract'],
  'shellfish':  ['shrimp', 'prawns', 'prawn', 'crab', 'lobster', 'crayfish', 'langoustine',
                 'barnacle', 'krill', 'scampi'],
  'fish':       ['cod', 'salmon', 'tuna', 'halibut', 'trout', 'bass', 'flounder', 'haddock',
                 'anchovy', 'anchovies', 'sardine', 'sardines', 'tilapia', 'catfish', 'mahi',
                 'pollock', 'herring', 'pike', 'perch', 'snapper', 'swordfish', 'mackerel',
                 'fish sauce', 'worcestershire sauce', 'caesar dressing', 'bouillabaisse',
                 'fish stock', 'fish extract', 'surimi', 'imitation crab'],
  'sesame':     ['sesame seed', 'sesame seeds', 'sesame oil', 'tahini', 'til', 'gingelly',
                 'benne', 'sesame flour'],
  'mustard':    ['mustard seed', 'mustard seeds', 'mustard powder', 'mustard oil', 'mustard flour',
                 'mustard leaves', 'mustard greens'],
  'celery':     ['celery seed', 'celery seeds', 'celeriac', 'celery salt', 'celery oil',
                 'celery powder'],
  'lupin':      ['lupin flour', 'lupin seed', 'lupin bean', 'lupine', 'lupin protein'],
  'sulphites':  ['sulphur dioxide', 'sulfur dioxide', 'sodium sulphite', 'sodium sulfite',
                 'sodium bisulphite', 'sodium bisulfite', 'sodium metabisulphite',
                 'sodium metabisulfite', 'potassium bisulphite', 'potassium bisulfite',
                 'potassium metabisulphite', 'potassium metabisulfite', 'e220', 'e221', 'e222',
                 'e223', 'e224', 'e225', 'e226', 'e227', 'e228'],
  'molluscs':   ['squid', 'octopus', 'cuttlefish', 'clam', 'clams', 'oyster', 'oysters',
                 'mussel', 'mussels', 'scallop', 'scallops', 'abalone', 'snail', 'escargot',
                 'whelk', 'periwinkle'],
};

/**
 * Cross-validate that an ingredient text actually relates to the resolved allergen.
 * Prevents AI hallucinations like mapping "whey (milk)" → "Eggs".
 * For custom allergens not in the built-in dictionary, we trust the AI.
 */
function isIngredientValidMatch(ingredient: string, allergenName: string): boolean {
  const ingLower = ingredient.toLowerCase();
  const key = allergenName.toLowerCase();

  const wholeWord = (term: string) => {
    const esc = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`(?<![a-zA-Z])${esc}(?![a-zA-Z])`, 'i').test(ingLower);
  };

  // Whole-word match on allergen name itself
  if (wholeWord(key)) return true;

  // De-pluralised match: "peanuts" → "peanut" catches "peanut flour", "peanut oil" etc.
  const root = key.replace(/s$/, '');
  if (root.length >= 3 && wholeWord(root)) return true;

  // Match via synonym dictionary
  const synonyms = ALLERGEN_SYNONYMS[key] ?? [];
  if (synonyms.some(s => wholeWord(s))) return true;

  // Custom allergen not in our built-in dictionary — trust the AI
  if (!(key in ALLERGEN_SYNONYMS)) return true;

  return false;
}

/**
 * Given a term the AI returned (e.g. "casein"), find the canonical user allergen name
 * (e.g. "Dairy") from the user's allergen list, using the synonym map as a bridge.
 */
function resolveToUserAllergen(aiTerm: string, userAllergens: string[]): string | null {
  const termLower = aiTerm.toLowerCase().trim();
  for (const userAllergen of userAllergens) {
    const key = userAllergen.toLowerCase();
    // Direct match
    if (termLower === key) return userAllergen;
    // Synonym match via built-in map — exact match only (no substring)
    const synonyms = ALLERGEN_SYNONYMS[key] ?? [];
    if (synonyms.some(s => termLower === s)) return userAllergen;
    // AI term starts with the user allergen name (e.g. "peanut butter" → "peanuts")
    // but only if the allergen name is at least 4 chars to avoid short false matches
    if (key.length >= 4 && termLower.startsWith(key)) return userAllergen;
  }
  return null;
}

/**
 * Normalise matchedAllergens in the AI response so they map back to the user's
 * own allergen names (e.g. "casein" → "Dairy", "albumin" → "Eggs").
 */
function normaliseAllergenResponse(
  parsed: any,
  userAllergens: string[],
): any {
  // Skip English-only cross-validation for non-English labels — the synonym
  // dictionary only contains English terms so Spanish/French/etc. ingredient
  // text ("Leche", "Huevos", "Almendras") would be incorrectly dropped.
  const isEnglishLabel = !parsed.originalLanguage ||
    parsed.originalLanguage.toLowerCase().includes('english');

  if (Array.isArray(parsed.detectedAllergens)) {
    parsed.detectedAllergens = parsed.detectedAllergens
      .map((d: any) => ({
        ...d,
        matchedAllergens: (d.matchedAllergens as string[])
          .map(m => resolveToUserAllergen(m, userAllergens))
          .filter((v): v is string => v !== null)           // drop terms that didn't map to a user allergen
          .filter((v, i, arr) => arr.indexOf(v) === i),    // deduplicate
      }))
      .filter((d: any) => {
        if (d.matchedAllergens.length === 0) return false; // nothing resolved — drop entry
        // Cross-validate only for English labels — for other languages trust the AI,
        // since our synonym dictionary is English-only.
        if (!isEnglishLabel) return true;
        return d.matchedAllergens.some((name: string) => isIngredientValidMatch(d.ingredient, name));
      });
  }
  if (Array.isArray(parsed.traceAllergens)) {
    parsed.traceAllergens = parsed.traceAllergens
      .map((t: any) => ({
        ...t,
        allergens: (t.allergens as string[])
          .map(a => resolveToUserAllergen(a, userAllergens))
          .filter((v): v is string => v !== null)
          .filter((v, i, arr) => arr.indexOf(v) === i),
      }))
      .filter((t: any) => t.allergens.length > 0);
  }
  return parsed;
}

// POST /api/analyze — open to guests and authenticated users
router.post('/', analyzeLimiter, async (req: Request, res: Response) => {
  const { base64Image, userAllergens } = req.body;
  if (!base64Image) { res.status(400).json({ error: 'base64Image is required.' }); return; }

  const allergenList = Array.isArray(userAllergens) && userAllergens.length > 0
    ? userAllergens.join(', ')
    : 'common allergens (peanuts, dairy, gluten, eggs, soy, tree nuts, shellfish, fish, sesame)';

  const prompt = `Analyze this food product label image thoroughly.

FIRST — assess image quality and completeness:
- If the image is blurry, out of focus, or too low quality to reliably read ingredients, set "ingredientsVisible" to false, "imageIssue" to "blurry", and safetyRating to "unknown". Do NOT attempt to guess ingredients from a blurry image.
- If the ingredient list appears cut off, partially visible, or incomplete (e.g. the list is truncated mid-sentence or clearly continues beyond the frame), set "ingredientsVisible" to false, "imageIssue" to "incomplete", and safetyRating to "unknown". Do NOT declare safe if the full ingredient list is not visible.
- If the image shows only the front of the product, logo, or no ingredient list at all, set "ingredientsVisible" to false, "imageIssue" to "not_found", and safetyRating to "unknown".
- Only proceed with analysis if the ingredient list is fully visible and clearly readable.

1. If the product name is visible, extract it.
2. Extract ALL ingredients listed on the label.
3. The user wants to avoid these specific items: ${allergenList}.
   These are the user's PERSONAL avoidances — they may include traditional allergens, intolerances, dietary preferences, or any ingredient they wish to avoid (e.g. "palm oil", "MSG", "artificial sweeteners").
   - Flag ANY ingredient that IS or CONTAINS one of the listed items, including variant names, derivatives, or forms of that ingredient.
   - Examples: "palm oil" matches "sustainable palm oil", "palm olein", "palm kernel oil", "fractionated palm fat".
   - "Dairy" matches "casein", "whey", "lactose", "milk solids", "butter", "cream".
   - Flag it even if it is not a traditional medical allergen — the user has chosen to avoid it.
4. If the label is not in English, translate the full ingredient list to English.
5. For each matched item present as a direct ingredient, specify the exact ingredient text from the label and explain why it matches.
6. For cross-contamination / "may contain" / trace warnings on the label, list each as a traceAllergen with which allergens from [${allergenList}] are at risk and the exact warning text from the label.
7. Assign a safety rating:
   - "safe"    → none of the listed allergens found, no trace warnings
   - "warning" → only "may contain" / trace / cross-contamination warnings for listed allergens
   - "danger"  → allergens are explicitly listed as direct ingredients
8. If a Nutrition Facts panel is visible, extract: calories, protein, carbs, fat, fiber, sugar (as strings with units, e.g. "250 kcal").

Respond ONLY with valid JSON in this exact shape:
{
  "productName": string | null,
  "ingredients": string[],
  "detectedAllergens": [{ "ingredient": string, "matchedAllergens": string[], "explanation": string }],
  "traceAllergens": [{ "allergens": string[], "warning": string }],
  "originalLanguage": string,
  "translation": string | null,
  "ingredientsVisible": boolean,
  "imageIssue": "blurry" | "incomplete" | "not_found" | null,
  "safetyRating": "safe" | "warning" | "danger" | "unknown",
  "nutritionalInfo": { "calories": string, "protein": string, "carbs": string, "fat": string, "fiber": string, "sugar": string } | null
}`;

  // Retry helper — up to 3 attempts with exponential backoff
  async function fetchWithRetry(url: string, options: RequestInit, maxAttempts = 3): Promise<globalThis.Response> {
    let lastError: Error = new Error('Unknown error');
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 30_000); // 30s timeout per attempt
      try {
        const res = await fetch(url, { ...options, signal: controller.signal });
        clearTimeout(timeout);
        // Retry on 5xx server errors but not on 4xx client errors
        if (res.status >= 500 && attempt < maxAttempts) {
          await new Promise(r => setTimeout(r, 1000 * attempt)); // 1s, 2s backoff
          continue;
        }
        return res;
      } catch (err) {
        clearTimeout(timeout);
        lastError = err as Error;
        if (attempt < maxAttempts) {
          await new Promise(r => setTimeout(r, 1000 * attempt));
        }
      }
    }
    throw lastError;
  }

  let openaiRes: globalThis.Response;
  try {
    openaiRes = await fetchWithRetry('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        response_format: { type: 'json_object' },
        messages: [
          {
            role: 'user',
            content: [
              { type: 'text', text: prompt },
              { type: 'image_url', image_url: { url: `data:image/jpeg;base64,${base64Image}`, detail: 'high' } },
            ],
          },
        ],
      }),
    });
  } catch (err) {
    const msg = (err as Error).message?.includes('abort')
      ? 'Analysis timed out. Please try again.'
      : 'Could not reach the AI service. Please try again.';
    res.status(502).json({ error: msg }); return;
  }

  const data = await openaiRes.json().catch(() => ({}));

  if (!openaiRes.ok) {
    res.status(502).json({ error: data.error?.message || 'OpenAI request failed' }); return;
  }

  if (!data.choices?.[0]?.message?.content) {
    res.status(502).json({ error: 'No response from OpenAI' }); return;
  }

  // Parse and validate the AI response
  let parsed: any;
  try {
    parsed = JSON.parse(data.choices[0].message.content);
  } catch {
    res.status(502).json({ error: 'AI returned malformed response. Please try again.' }); return;
  }

  const validRatings = ['safe', 'warning', 'danger', 'unknown'];
  if (typeof parsed.ingredientsVisible !== 'boolean' || !validRatings.includes(parsed.safetyRating)) {
    res.status(502).json({ error: 'AI response was incomplete. Please try again.' }); return;
  }

  if (!Array.isArray(parsed.ingredients))        parsed.ingredients = [];
  if (!Array.isArray(parsed.detectedAllergens))  parsed.detectedAllergens = [];
  if (!Array.isArray(parsed.traceAllergens))     parsed.traceAllergens = [];

  // Normalise AI-returned allergen names back to the user's own allergen names
  const userAllergenNames = Array.isArray(userAllergens) ? userAllergens : [];
  const normalised = normaliseAllergenResponse(parsed, userAllergenNames);

  res.json({ ...normalised, timestamp: Date.now() });
});

export default router;
