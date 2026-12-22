// SHARED FILE. An identical copy lives in the other repo:
//   eat-surely-server/src/lib/matching.ts  and  allergen-reader-ios/src/services/matching.ts
// Change both together. The word list and the rules for reading label text are
// here so the server and the app can't disagree about what counts as an allergen.

export const ALLERGEN_SYNONYMS: Record<string, string[]> = {
  'dairy':      ['milk', 'milks', 'whole milk', 'skim milk', 'milk solids', 'milk powder', 'milk protein',
                 'milk protein concentrate', 'milk protein isolate', 'skim milk powder', 'dry milk',
                 'casein', 'caseinate', 'sodium caseinate', 'calcium caseinate', 'whey', 'whey powder',
                 'whey protein', 'whey protein concentrate', 'whey protein isolate', 'sweet whey',
                 'lactose', 'lactalbumin', 'lactoglobulin', 'butter', 'buttermilk',
                 'butterfat', 'cream', 'ghee', 'cheese', 'curds', 'yogurt', 'yoghurt', 'kefir',
                 'lactulose', 'nougat', 'recaldent', 'nisin',
                 'milkfat', 'mozzarella', 'parmesan', 'cheddar', 'ricotta', 'mascarpone', 'feta', 'gouda', 'brie', 'paneer', 'quark', 'creme fraiche', 'custard', 'half and half'],
  'peanuts':    ['peanut', 'peanuts', 'groundnut', 'groundnuts', 'ground nut', 'ground nuts',
                 'arachis oil', 'monkey nuts', 'beer nuts', 'mixed nuts', 'peanut butter',
                 'peanut flour', 'peanut oil', 'peanut protein', 'peanut extract',
                 'defatted peanut flour', 'roasted peanuts', 'dry roasted peanuts'],
  'gluten':     ['wheat', 'wheat flour', 'wheat starch', 'wheat protein', 'wheat germ', 'wheat bran',
                 'spelt', 'kamut', 'einkorn', 'emmer', 'farro', 'durum', 'semolina', 'triticale',
                 'rye', 'barley', 'barley malt', 'malt', 'malt extract', 'malt vinegar',
                 'oats', 'oat flour', 'triticum', 'hordeum', 'secale', 'avena', 'bulgur', 'couscous',
                 'seitan',
                 'oat', 'oat bran', 'wholewheat', 'wholemeal', 'graham flour'],
  'eggs':       ['egg', 'egg white', 'egg yolk', 'egg powder', 'egg solids', 'dried egg',
                 'albumin', 'albumen', 'globulin', 'lysozyme', 'mayonnaise', 'meringue',
                 'ovalbumin', 'ovomucin', 'ovomucoid', 'ovovitellin', 'silici albuminate',
                 'livetin', 'vitellin', 'e1105',
                 'mayo', 'aioli'],
  'soy':        ['soya', 'soybean', 'soy bean', 'soy protein', 'soy flour', 'soy milk',
                 'soy sauce', 'shoyu', 'tamari', 'miso', 'tempeh', 'tofu', 'edamame',
                 'textured vegetable protein', 'tvp', 'hydrolyzed soy protein', 'kinako',
                 'okara', 'soy lecithin', 'e322',
                 'soymilk', 'textured soy protein'],
  'tree nuts':  ['almond', 'almonds', 'cashew', 'cashews', 'walnut', 'walnuts', 'pecan', 'pecans',
                 'pistachio', 'pistachios', 'brazil nut', 'brazil nuts', 'hazelnut', 'hazelnuts',
                 'macadamia', 'macadamia nut', 'pine nut', 'pine nuts', 'chestnut', 'chestnuts',
                 'hickory nut', 'beechnut', 'coconut', 'shea nut', 'praline', 'marzipan',
                 'gianduja', 'nougat', 'nut oil', 'nut extract',
                 'filbert', 'tree nut'],
  'shellfish':  ['crustacean', 'crustaceans', 'shrimp', 'prawns', 'prawn', 'crab', 'lobster', 'crayfish', 'langoustine',
                 'barnacle', 'krill', 'scampi',
                 'crawfish', 'langostino'],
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
                 'whelk', 'periwinkle',
                 'calamari', 'mollusc'],
  // Not one of the app's defaults, but a common name for people to add.
  'wheat':      ['wholewheat', 'whole wheat', 'semolina', 'durum', 'spelt', 'farro', 'bulgur', 'couscous',
                 'seitan', 'kamut', 'einkorn', 'emmer', 'triticum', 'graham flour'],
};

// Other names people type for a built-in allergen.
const ALIASES: Record<string, string[]> = {
  'milk': ['dairy'], "cow's milk": ['dairy'], 'cow milk': ['dairy'], 'cows milk': ['dairy'], 'lactose': ['dairy'], 'milk protein': ['dairy'],
  'egg': ['eggs'], 'peanut': ['peanuts'], 'tree nut': ['tree nuts'], 'nut': ['peanuts', 'tree nuts'], 'nuts': ['peanuts', 'tree nuts'],
  'soya': ['soy'], 'soybean': ['soy'], 'soybeans': ['soy'], 'celiac': ['gluten'], 'coeliac': ['gluten'], 'celiac disease': ['gluten'],
  'crustacean': ['shellfish'], 'crustaceans': ['shellfish'], 'seafood': ['fish', 'shellfish', 'molluscs'],
  'mollusc': ['molluscs'], 'mollusk': ['molluscs'], 'mollusks': ['molluscs'], 'lupine': ['lupin'],
  'sulfite': ['sulphites'], 'sulfites': ['sulphites'], 'sulphite': ['sulphites'], 'sesame seed': ['sesame'], 'sesame seeds': ['sesame'],
};

// Label wording that covers more than one allergen.
const GROUPS: Record<string, string[]> = {
  'nut': ['peanuts', 'tree nuts'], 'nuts': ['peanuts', 'tree nuts'], 'mixed nuts': ['peanuts', 'tree nuts'],
  'seafood': ['fish', 'shellfish', 'molluscs'], 'shellfish': ['shellfish', 'molluscs'],
};

const clean = (s: string) =>
  s.toLowerCase().normalize('NFKD').replace(/\p{M}/gu, '').replace(/[\u2018\u2019]/g, "'").replace(/[-_\u2010-\u2015]/g, ' ').replace(/\s+/g, ' ').trim();

function singular(s: string): string {
  if (/[^aeiou]ies$/.test(s)) return s.slice(0, -3) + 'y';
  if (/(?:o|x|ch|sh|ss)es$/.test(s)) return s.slice(0, -2);
  return /[^s]s$/.test(s) ? s.slice(0, -1) : s;
}

function hasWord(text: string, term: string): boolean {
  const esc = (t: string) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const base = singular(term);
  const plural = base.endsWith('y') ? `${esc(base.slice(0, -1))}(?:y|ies|ys)` : `${esc(base)}(?:e?s)?`;
  return new RegExp(`(?<![\\p{L}\\d])(?:${esc(term)}|${plural})(?![\\p{L}\\d])`, 'u').test(text);
}

/** Built-in allergens this name stands for. Empty for a truly custom name such as "Palm Oil". */
export function builtInKeys(name: string): string[] {
  const n = clean(name);
  if (ALIASES[n]) return ALIASES[n];
  return ALLERGEN_SYNONYMS[n] ? [n] : [];
}

// "gluten-free", "dairy free": the word is there to say the allergen is not.
const FREE = /\b(?:gluten|wheat|dairy|milk|lactose|casein|eggs?|(?:tree )?nuts?|peanuts?|soya?|sesame|fish|shellfish|sulphites?|sulfites?) free\b/g;
const PLANT = 'coconut|almond|oat|rice|soya?|cashew|hemp|hazelnut|pea|macadamia|pistachio|walnut';
const NOT_DAIRY = [
  new RegExp(`\\b(?:${PLANT}|cocoa|cacao|shea|peanut|nut|seed|sunflower|apple) butter\\b`, 'g'),
  // "almond milk chocolate" is almonds in milk chocolate, so it stays.
  new RegExp(`\\b(?:${PLANT}) (?:milk(?! chocolate)|cream|yogh?urt)\\b`, 'g'),
  /\bcream of tartar\b/g, /\bbutter (?:beans?|lettuce)\b/g,
  /\b(?:vegan|plant based|dairy free|non dairy) (?:butter|cheese|cream|milk|yogh?urt|mozzarella|cheddar|parmesan|feta)\b/g,
];
const NOT_EGG = [/\b(?:vegan|egg free|eggless) (?:mayo(?:nnaise)?|aioli|meringue)\b/g];
const PLAIN_NUTS = /(?<!\p{L})(?<!(?:tree|pine|brazil|ground|monkey|beer|hickory|macadamia|shea|tiger) )nuts?(?!\p{L})/u;

function mentionsKey(prepared: string, key: string): boolean {
  let t = prepared;
  if (key === 'dairy') for (const re of NOT_DAIRY) t = t.replace(re, ' ');
  if (key === 'eggs') for (const re of NOT_EGG) t = t.replace(re, ' ');
  if (key === 'tree nuts') t = t.replace(/\bwater chestnuts?\b/g, ' ');
  if (key === 'molluscs') t = t.replace(/\boyster mushrooms?\b/g, ' ');
  // Oats are the only gluten word that "gluten-free" can clear. Gluten-free wheat starch is still wheat.
  if (key === 'gluten' && /\bgluten free\b/.test(t)) t = t.replace(/\boats?\b/g, ' ');
  t = t.replace(FREE, ' ');
  if ((key === 'peanuts' || key === 'tree nuts') && PLAIN_NUTS.test(t)) return true;
  if (GROUPS.seafood.includes(key) && hasWord(t, 'seafood')) return true;
  if (key === 'molluscs' && hasWord(t, 'shellfish')) return true;
  return hasWord(t, key) || (ALLERGEN_SYNONYMS[key] ?? []).some(s => hasWord(t, clean(s)));
}

/** Does this label text mention something the user avoids? */
export function mentions(text: string, allergenName: string): boolean {
  const t = clean(text), n = clean(allergenName);
  if (n === '') return false;
  const keys = builtInKeys(n);
  if (keys.length > 0) return keys.some(k => mentionsKey(t, k));
  return hasWord(t.replace(FREE, ' '), n);
}

function isExactly(term: string, key: string): boolean {
  if (GROUPS[term]?.includes(key)) return true;
  return [key, ...(ALLERGEN_SYNONYMS[key] ?? [])].some(s => singular(clean(s)) === singular(term));
}

// When the AI names a neighbouring allergen, treat it as a match rather than argue.
const NEIGHBOURS: Record<string, string[]> = { wheat: ['wheat', 'gluten'], shellfish: ['shellfish', 'molluscs'] };

/** Which of the user's names does this allergen term from the AI refer to? */
export function resolveTerm(term: string, userAllergens: string[]): string[] {
  const t = clean(term);
  const keysOf = (a: string) => builtInKeys(a).flatMap(k => NEIGHBOURS[k] ?? [k]);
  const exact = userAllergens.filter(a => singular(clean(a)) === singular(t) || keysOf(a).some(k => isExactly(t, k)));
  return exact.length > 0 ? exact : userAllergens.filter(a => mentions(t, a));
}

/** The whole term is a built-in allergen. "milk and huevo" is not: we only know half of it. */
export const isBuiltInTerm = (term: string) => Object.keys(ALLERGEN_SYNONYMS).some(k => isExactly(clean(term), k));

const TRACE = /\bmay (?:also )?contain|\btraces?\b|\bcross (?:contact|contamination)\b|\b(?:facility|factory|equipment|production line)\b/;

export interface TextHit { text: string; names: string[]; trace: boolean }

/** Find the user's allergens in label text: ingredient lines, translations and "may contain" statements. */
export function scanText(texts: string[], userAllergens: string[]): TextHit[] {
  return texts.flatMap(t => t.split(/[.;\n]+/)).flatMap(sentence => {
    const trace = TRACE.test(clean(sentence));
    // Split a list into ingredients, but keep brackets with the ingredient they belong to.
    const pieces = trace ? [sentence] : sentence.split(/,(?![^(\[]*[)\]])/);
    return pieces.map(p => ({ text: p.trim(), trace, names: userAllergens.filter(a => mentions(p, a)) }));
  }).filter(h => h.names.length > 0);
}
