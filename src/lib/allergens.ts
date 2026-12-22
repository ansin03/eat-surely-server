// Comprehensive synonym map: canonical allergen name (lowercase) → known variants/derivatives
export const ALLERGEN_SYNONYMS: Record<string, string[]> = {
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
  'shellfish':  ['crustacean', 'crustaceans', 'shrimp', 'prawns', 'prawn', 'crab', 'lobster', 'crayfish', 'langoustine',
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
  'sulphites':  ['sulphite', 'sulfite', 'sulfites', 'sulphur dioxide', 'sulfur dioxide', 'sodium sulphite', 'sodium sulfite',
                 'sodium bisulphite', 'sodium bisulfite', 'sodium metabisulphite',
                 'sodium metabisulfite', 'potassium bisulphite', 'potassium bisulfite',
                 'potassium metabisulphite', 'potassium metabisulfite', 'e220', 'e221', 'e222',
                 'e223', 'e224', 'e225', 'e226', 'e227', 'e228'],
  'molluscs':   ['mollusc', 'mollusk', 'mollusks', 'squid', 'octopus', 'cuttlefish', 'clam', 'clams', 'oyster', 'oysters',
                 'mussel', 'mussels', 'scallop', 'scallops', 'abalone', 'snail', 'escargot',
                 'whelk', 'periwinkle'],
};


// Label wording that covers more than one allergen. "May contain nuts" does not
// say which nuts, so it has to count for both peanuts and tree nuts.
const GROUP_TERMS: Record<string, string[]> = {
  'nut':       ['peanuts', 'tree nuts'],
  'nuts':      ['peanuts', 'tree nuts'],
  'mixed nuts': ['peanuts', 'tree nuts'],
  'seafood':   ['fish', 'shellfish', 'molluscs'],
  'shellfish': ['shellfish', 'molluscs'],
};

// Ingredients that can only come from one allergen. Used to overrule an AI
// mix-up such as "whey (milk)" → Eggs. Keep compound foods (nougat, sauces) out:
// they can contain several allergens, so the AI may well be right about them.
const SINGLE_SOURCE: Record<string, string> = {
  'milk': 'dairy', 'skim milk': 'dairy', 'milk powder': 'dairy', 'milk solids': 'dairy', 'whey': 'dairy',
  'whey powder': 'dairy', 'casein': 'dairy', 'sodium caseinate': 'dairy', 'lactose': 'dairy',
  'egg': 'eggs', 'egg white': 'eggs', 'egg yolk': 'eggs', 'egg powder': 'eggs',
  'wheat': 'gluten', 'wheat flour': 'gluten', 'barley': 'gluten', 'rye': 'gluten',
  'soy': 'soy', 'soya': 'soy', 'soybean': 'soy', 'soybeans': 'soy', 'soy lecithin': 'soy',
  'peanut': 'peanuts', 'peanuts': 'peanuts',
};

const clean = (s: string) => s.toLowerCase().trim();
const singular = (s: string) => s.replace(/s$/, '');

function hasWord(text: string, term: string): boolean {
  const esc = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  // Also accept the plural: "soybean" has to match "soybeans".
  return new RegExp(`(?<!\\p{L})${esc}(?:e?s)?(?!\\p{L})`, 'iu').test(text);
}

/** Does this text name the allergen exactly (allowing plurals and synonyms)? */
function isExactly(term: string, key: string): boolean {
  if (GROUP_TERMS[term]?.includes(key)) return true;
  return [key, ...(ALLERGEN_SYNONYMS[key] ?? [])].some(s => s === term || singular(s) === singular(term));
}

// Contain a dairy word but are not dairy.
const NOT_DAIRY = /\b(?:cocoa|cacao|shea|peanut|almond|cashew|nut|seed|apple) butter\b|\b(?:coconut|almond|oat|rice|soy|soya|cashew|hemp) (?:milk|cream|yogurt|yoghurt)\b|\bcream of tartar\b/gi;
// "nuts" on its own, not "tree nuts", "pine nuts" or "nut-free".
const PLAIN_NUTS = /(?<!\p{L})(?<!(?:tree|pine|brazil|ground|monkey|beer|hickory|macadamia|shea|tiger)[ -])nuts?(?!\p{L}|[ -]free)/iu;

/** Does this text mention the allergen anywhere (allowing plurals and synonyms)? */
function mentions(text: string, key: string): boolean {
  if (key === 'dairy') text = text.replace(NOT_DAIRY, ' ');
  if ((key === 'peanuts' || key === 'tree nuts') && PLAIN_NUTS.test(text)) return true;
  if (GROUP_TERMS['seafood'].includes(key) && hasWord(text, 'seafood')) return true;
  if (key === 'molluscs' && hasWord(text, 'shellfish')) return true;
  const root = singular(key);
  return hasWord(text, key)
    || (root.length >= 3 && hasWord(text, root))
    || (ALLERGEN_SYNONYMS[key] ?? []).some(s => hasWord(text, s));
}

function resolve(term: string, userAllergens: string[]): string[] {
  const t = clean(term);
  const exact = userAllergens.filter(a => isExactly(t, clean(a)));
  return exact.length > 0 ? exact : userAllergens.filter(a => mentions(t, clean(a)));
}

/** The whole term is a standard allergen. "milk and huevo" is not: we only know half of it. */
const isKnownAllergen = (term: string) => Object.keys(ALLERGEN_SYNONYMS).some(k => isExactly(clean(term), k));
const mentionsKnownAllergen = (text: string) => Object.keys(ALLERGEN_SYNONYMS).some(k => mentions(text, k));

const unique = <T>(xs: T[]) => [...new Set(xs)];

/** The one allergen this ingredient must come from, or null if we can't be certain. */
function singleSource(ingredient: string): string | null {
  const parts = ingredient.split(/[()[\],]/).map(clean).filter(Boolean);
  const sources = unique(parts.map(p => SINGLE_SOURCE[p] ?? null));
  return sources.length === 1 ? sources[0] : null;
}

type Outcome = { names: string[]; explained: boolean };

/**
 * Map the AI's allergen terms onto the user's own allergen names.
 * `explained` is true when finding no match is fine: every term is a standard
 * allergen this user doesn't avoid, or the AI listed the ingredient without
 * claiming a match. False means we could not make sense of it.
 */
function match(terms: string[], text: string, userAllergens: string[], aiSaysSafe: boolean): Outcome {
  let names = unique(terms.flatMap(t => resolve(t, userAllergens)));
  const source = singleSource(text);
  if (source) names = names.filter(n => !(clean(n) in ALLERGEN_SYNONYMS) || clean(n) === source);
  if (names.length === 0) names = userAllergens.filter(a => mentions(text, clean(a)));
  const explained = names.length > 0 || source !== null
    || (terms.length > 0 ? terms.every(isKnownAllergen) : aiSaysSafe || mentionsKnownAllergen(text));
  return { names, explained };
}

const strings = (x: unknown): string[] =>
  Array.isArray(x) ? x.filter((v): v is string => typeof v === 'string' && v.trim() !== '') : [];
const objects = (x: unknown): any[] => Array.isArray(x) ? x.filter(v => v && typeof v === 'object') : [];

/**
 * Turn the raw AI reply into the result the app shows.
 *
 * Rule: never let a scan come out "safe" when the AI flagged something we could
 * not account for. Those scans are returned as unreadable instead. Installed app
 * versions already refuse to show a verdict when `ingredientsVisible` is false,
 * so this protects them without an app update.
 */
export function finaliseResult(ai: any, userAllergens: string[]): any {
  const result = { ...ai, ingredients: strings(ai.ingredients) };
  const aiSaysSafe = ai.safetyRating === 'safe';
  let explainedDrop = false;
  let unexplainedDetection = false;
  let unexplainedTrace = false;

  result.detectedAllergens = objects(ai.detectedAllergens).flatMap(d => {
    const ingredient = typeof d.ingredient === 'string' ? d.ingredient : '';
    const { names, explained } = match(strings(d.matchedAllergens), ingredient, userAllergens, aiSaysSafe);
    if (names.length === 0) {
      if (explained) explainedDrop = true; else unexplainedDetection = true;
      return [];
    }
    return [{ ...d, ingredient, explanation: typeof d.explanation === 'string' ? d.explanation : '', matchedAllergens: names }];
  });

  result.traceAllergens = objects(ai.traceAllergens).flatMap(t => {
    const warning = typeof t.warning === 'string' ? t.warning : '';
    const terms = strings(t.allergens);
    // The warning text is checked too, in case the AI left an allergen off its list.
    const names = unique([...terms.flatMap(a => resolve(a, userAllergens)), ...userAllergens.filter(a => mentions(warning, clean(a)))]);
    if (names.length > 0) return [{ ...t, warning, allergens: names }];
    if (terms.length > 0 ? terms.every(isKnownAllergen) : aiSaysSafe) explainedDrop = true; else unexplainedTrace = true;
    return [];
  });

  const detected = result.detectedAllergens.length > 0;
  const traces = result.traceAllergens.length > 0;

  if (ai.ingredientsVisible === false) return { ...result, safetyRating: 'unknown' };
  if (detected) return { ...result, safetyRating: 'danger' };

  if (!traces && result.ingredients.length === 0) return unreadable(result, 'not_found');

  const flaggedWithoutReason = !aiSaysSafe && !traces && !explainedDrop;
  if (unexplainedDetection || (unexplainedTrace && !traces) || flaggedWithoutReason) {
    console.warn('[analyze] AI flagged something that could not be matched; returning unreadable');
    return { ...unreadable(result, 'blurry'), unverified: true };
  }
  return { ...result, safetyRating: traces ? 'warning' : 'safe' };
}

function unreadable(result: any, imageIssue: 'blurry' | 'not_found') {
  return { ...result, ingredientsVisible: false, imageIssue, safetyRating: 'unknown' };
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
