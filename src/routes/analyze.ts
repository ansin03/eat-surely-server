import { Router, Request, Response } from 'express';
import rateLimit, { ipKeyGenerator } from 'express-rate-limit';
import { wrap } from '../middleware/wrap.js';
import { optionalUserId } from '../middleware/auth.js';
import { finaliseResult, responseSchema } from '../lib/allergens.js';

const router = Router();

const analyzeLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 10,
  // Signed-in users get their own allowance; guests are counted by address.
  keyGenerator: (req) => { const id = optionalUserId(req); return id ? `user:${id}` : ipKeyGenerator(req.ip ?? ''); },
  message: { error: 'Too many scan requests. Please wait a moment and try again.' },
  standardHeaders: true,
  legacyHeaders: false,
});

const COMMON_ALLERGENS = ['peanuts', 'dairy', 'gluten', 'eggs', 'soy', 'tree nuts', 'shellfish', 'fish', 'sesame'];

// POST /api/analyze — open to guests and authenticated users
router.post('/', analyzeLimiter, wrap(async (req: Request, res: Response) => {
  const { base64Image, userAllergens } = req.body;
  if (typeof base64Image !== 'string' || !base64Image) { res.status(400).json({ error: 'base64Image is required.' }); return; }

  const requested: unknown[] = Array.isArray(userAllergens) ? userAllergens : [];
  if (requested.length > 100 || requested.some(a => typeof a !== 'string' || a.length > 100)) {
    res.status(400).json({ error: 'userAllergens must be up to 100 names of at most 100 characters.' }); return;
  }
  const cleaned = [...new Set((requested as string[]).map(a => a.trim()).filter(Boolean))];
  const allergenNames = cleaned.length > 0 ? cleaned : COMMON_ALLERGENS;
  const allergenList = allergenNames.join(', ');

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
   List ONLY ingredients that match one of the items above, always with the matching item. Do not list ingredients that match nothing.
5. For each matched item present as a direct ingredient, specify the exact ingredient text from the label and explain why it matches.
6. For cross-contamination / "may contain" / trace warnings on the label, list each as a traceAllergen with which allergens from [${allergenList}] are at risk and the exact warning text from the label.
   In both lists, use ONLY these exact names, in English, whatever language the label is in: ${JSON.stringify(allergenNames)}.
   A general warning such as "may contain nuts" applies to every listed item it could cover (both peanuts and tree nuts).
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

  const askOpenAI = (responseFormat: object) =>
    fetchWithRetry('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        response_format: responseFormat,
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

  let openaiRes: globalThis.Response;
  try {
    openaiRes = await askOpenAI(responseSchema(allergenNames));
    if (openaiRes.status === 400) {
      // e.g. a custom allergen name the schema can't express. finaliseResult
      // still guards the free-form reply.
      console.warn('[analyze] structured request rejected, retrying without a schema');
      openaiRes = await askOpenAI({ type: 'json_object' });
    }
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
  if (!parsed || typeof parsed.ingredientsVisible !== 'boolean' || !validRatings.includes(parsed.safetyRating)) {
    res.status(502).json({ error: 'AI response was incomplete. Please try again.' }); return;
  }

  res.json({ ...finaliseResult(parsed, allergenNames), timestamp: Date.now() });
}));

export default router;
