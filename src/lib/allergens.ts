import { builtInKeys, isBuiltInTerm, mentions, resolveTerm, scanText } from './matching.js';

const unique = <T>(xs: T[]) => [...new Set(xs)];
const text = (x: unknown) => (typeof x === 'string' ? x : '');
const strings = (x: unknown): string[] =>
  (Array.isArray(x) ? x : [x]).filter((v): v is string => typeof v === 'string' && v.trim() !== '');

/** Entries should be objects. Plain strings are understood too; anything else is kept as {} so it counts as unexplained. */
const entries = (x: unknown, fromString: (s: string) => any): any[] =>
  (Array.isArray(x) ? x : typeof x === 'string' && x.trim() ? [x] : [])
    .map(v => (typeof v === 'string' ? fromString(v) : v && typeof v === 'object' ? v : {}));

// Ingredients that can only come from one allergen. If the AI blames a different
// one ("whey" → Eggs), one of the two is wrong and we can't tell which.
const SINGLE_SOURCE: Record<string, string> = {
  'milk': 'dairy', 'skim milk': 'dairy', 'milk powder': 'dairy', 'whey': 'dairy', 'whey powder': 'dairy', 'casein': 'dairy', 'lactose': 'dairy',
  'egg': 'eggs', 'egg white': 'eggs', 'egg yolk': 'eggs', 'wheat': 'gluten', 'wheat flour': 'gluten',
  'soy': 'soy', 'soya': 'soy', 'soybean': 'soy', 'soybeans': 'soy', 'soy lecithin': 'soy', 'peanut': 'peanuts', 'peanuts': 'peanuts',
};
function singleSource(ingredient: string): string | null {
  const parts = ingredient.split(/[()[\],]/).map(p => p.toLowerCase().trim()).filter(Boolean);
  const sources = unique(parts.map(p => SINGLE_SOURCE[p] ?? null));
  return sources.length === 1 ? sources[0] : null;
}

/**
 * Turn the raw AI reply into the result the app shows.
 *
 * Rule: "safe" needs the AI to say safe AND nothing to contradict it. Anything we
 * can't account for is returned as unreadable. Installed app versions already
 * refuse to show a verdict when `ingredientsVisible` is false, so this protects
 * them without an app update.
 */
export function finaliseResult(ai: any, userAllergens: string[]): any {
  const result = { ...ai, ingredients: Array.isArray(ai.ingredients) ? strings(ai.ingredients) : [], checkedAllergens: userAllergens };
  const aiSaysSafe = ai.safetyRating === 'safe';
  // Only when every name on the user's list is one we know can we be sure that a
  // built-in allergen the AI named is not on it.
  const listIsBuiltIn = userAllergens.every(a => builtInKeys(a).length > 0);
  let explainedDrop = false;
  let unexplainedDetection = false;
  let unexplainedTrace = false;

  /** Is it fine that none of the user's allergens matched? */
  const explained = (terms: string[]) => (terms.length > 0 ? listIsBuiltIn && terms.every(isBuiltInTerm) : aiSaysSafe);

  const detected: any[] = [];
  for (const d of entries(ai.detectedAllergens, s => ({ ingredient: s }))) {
    const ingredient = text(d.ingredient);
    const terms = strings(d.matchedAllergens);
    const claimed = unique(terms.flatMap(t => resolveTerm(t, userAllergens)));
    const names = unique([...claimed, ...userAllergens.filter(a => mentions(ingredient, a))]);
    const source = singleSource(ingredient);
    // Only a mix-up between built-in allergens can be spotted this way. Custom names
    // ("Casein", "Vegan") are the AI's call.
    const disputed = source !== null && names.length > 0 && names.every(n => builtInKeys(n).length > 0) && !names.some(n => builtInKeys(n).includes(source) || mentions(ingredient, n));
    if (names.length > 0 && !disputed) detected.push({ ...d, ingredient, explanation: text(d.explanation), matchedAllergens: names });
    else if (!disputed && explained(terms)) explainedDrop = true;
    else unexplainedDetection = true;
  }

  const traces: any[] = [];
  for (const t of entries(ai.traceAllergens, s => ({ allergens: [s], warning: s }))) {
    const warning = text(t.warning);
    const terms = strings(t.allergens);
    const names = unique([...terms.flatMap(a => resolveTerm(a, userAllergens)), ...userAllergens.filter(a => mentions(warning, a))]);
    if (names.length > 0) traces.push({ ...t, warning, allergens: names });
    else if (explained(terms)) explainedDrop = true;
    else unexplainedTrace = true;
  }

  // Second check: read the text ourselves for anything the AI left out.
  for (const hit of scanText([...result.ingredients, text(ai.translation)], userAllergens)) {
    const known = new Set([...detected.flatMap(d => d.matchedAllergens), ...(hit.trace ? traces.flatMap(t => t.allergens) : [])]);
    const missed = hit.names.filter(n => !known.has(n));
    if (missed.length === 0) continue;
    if (hit.trace) traces.push({ allergens: missed, warning: hit.text });
    else detected.push({ ingredient: hit.text, matchedAllergens: missed, explanation: `The label text mentions ${missed.join(', ')}.` });
  }
  result.detectedAllergens = detected;
  result.traceAllergens = traces;
  // Kept with the scan: if the matched allergen is switched off later, what we
  // could not match must still stop it from showing as safe.
  result.hasUnmatchedFlags = unexplainedDetection || unexplainedTrace;

  if (ai.ingredientsVisible === false) return { ...result, safetyRating: 'unknown' };
  if (detected.length > 0) return { ...result, safetyRating: 'danger' };
  if (unexplainedDetection) return unverified(result);
  if (traces.length > 0) return { ...result, safetyRating: 'warning' };

  // The AI said it could read the label but also reported a problem with the photo.
  if (['blurry', 'incomplete', 'not_found'].includes(ai.imageIssue)) return unreadable(result, ai.imageIssue);
  if (result.ingredients.length === 0) return unreadable(result, 'not_found');
  if (unexplainedTrace || (!aiSaysSafe && !explainedDrop)) return unverified(result);
  return { ...result, safetyRating: 'safe' };
}

function unreadable(result: any, imageIssue: string) {
  return { ...result, ingredientsVisible: false, imageIssue, safetyRating: 'unknown' };
}
function unverified(result: any) {
  console.warn('[analyze] AI flagged something that could not be matched; returning unreadable');
  return { ...unreadable(result, 'blurry'), unverified: true };
}

/** Structured-output schema that only lets the model answer with the user's own allergen names. */
export function responseSchema(allergenNames: string[]) {
  const obj = (properties: Record<string, unknown>) =>
    ({ type: 'object', properties, required: Object.keys(properties), additionalProperties: false });
  const str = { type: 'string' };
  const nullableStr = { type: ['string', 'null'] };
  const names = { type: 'array', items: { type: 'string', enum: allergenNames } };
  return {
    type: 'json_schema',
    json_schema: {
      name: 'label_analysis',
      strict: true,
      schema: obj({
        productName: nullableStr,
        ingredients: { type: 'array', items: str },
        detectedAllergens: { type: 'array', items: obj({ ingredient: str, matchedAllergens: names, explanation: str }) },
        traceAllergens: { type: 'array', items: obj({ allergens: names, warning: str }) },
        originalLanguage: str,
        translation: nullableStr,
        ingredientsVisible: { type: 'boolean' },
        imageIssue: { type: ['string', 'null'], enum: ['blurry', 'incomplete', 'not_found', null] },
        safetyRating: { type: 'string', enum: ['safe', 'warning', 'danger', 'unknown'] },
        nutritionalInfo: {
          anyOf: [
            obj({ calories: str, protein: str, carbs: str, fat: str, fiber: str, sugar: str }),
            { type: 'null' },
          ],
        },
      }),
    },
  };
}
