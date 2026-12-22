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
                 'oat', 'oat bran', 'wholewheat', 'wholemeal', 'graham flour', 'wheatflour'],
  'eggs':       ['egg', 'egg white', 'egg yolk', 'egg powder', 'egg solids', 'dried egg',
                 'albumin', 'albumen', 'globulin', 'lysozyme', 'mayonnaise', 'meringue',
                 'ovalbumin', 'ovomucin', 'ovomucoid', 'ovovitellin', 'silici albuminate',
                 'livetin', 'vitellin', 'e1105',
                 'mayo', 'aioli', 'eggwhite', 'eggyolk'],
  'soy':        ['soya', 'soybean', 'soy bean', 'soy protein', 'soy flour', 'soy milk',
                 'soy sauce', 'shoyu', 'tamari', 'miso', 'tempeh', 'tofu', 'edamame',
                 'textured vegetable protein', 'tvp', 'hydrolyzed soy protein', 'kinako',
                 'okara', 'soy lecithin', 'e322',
                 'soymilk', 'textured soy protein', 'soyabean'],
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
                 'seitan', 'kamut', 'einkorn', 'emmer', 'triticum', 'graham flour', 'wheatflour'],
};

// Other names people type for a built-in allergen.
const ALIASES: Record<string, string[]> = {
  // In everyday use "shellfish" includes clams, oysters and so on.
  'shellfish': ['shellfish', 'molluscs'],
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
  s.replace(/[™®©]/g, ' ').toLowerCase().normalize('NFKD').replace(/\p{M}/gu, '').replace(/[\u2018\u2019]/g, "'").replace(/ [-\u2010-\u2015]+ /g, ', ').replace(/[-_\u2010-\u2015]/g, ' ').replace(/\s+/g, ' ').trim();

function singular(s: string): string {
  if (/[^aeiou]ies$/.test(s)) return s.slice(0, -3) + 'y';
  if (/(?:o|x|ch|sh|ss)es$/.test(s)) return s.slice(0, -2);
  return /[^s]s$/.test(s) ? s.slice(0, -1) : s;
}

// Chinese, Japanese, Korean, Thai and similar scripts don't put spaces between words.
const UNSPACED = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}\p{Script=Thai}\p{Script=Lao}\p{Script=Khmer}\p{Script=Myanmar}]/u;

function wordPattern(term: string): RegExp {
  const esc = (t: string) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  if (UNSPACED.test(term)) return new RegExp(esc(term), 'u');
  // "E220", "E-220", "E 220" and "INS 220" are the same additive.
  const additive = /^e(\d{3,4})$/.exec(term);
  if (additive) return new RegExp(`(?<!\\p{Script=Latin})(?:e|ins) ?${additive[1]}(?!\\d)`, 'u');
  const base = singular(term);
  const plural = base.endsWith('y') ? `${esc(base.slice(0, -1))}(?:y|ies|ys)` : `${esc(base)}(?:e?s)?`;
  // Only a letter of the same alphabet continues a word: "milk1", "milk10%" and "含milk" all count.
  const letter = /\p{Script=Latin}/u.test(term) ? '\\p{Script=Latin}' : '\\p{L}';
  const end = /\d$/.test(term) ? '(?!\\d)' : '';
  return new RegExp(`(?<!${letter})(?:${esc(term)}|${plural})${end}(?!${letter})`, 'u');
}

// Building patterns is slow and the History screen checks many scans, so keep them.
const patterns = new Map<string, RegExp>();
function hasWord(text: string, term: string): boolean {
  let p = patterns.get(term);
  if (!p) { p = wordPattern(term); patterns.set(term, p); }
  return p.test(text);
}

/** Built-in allergens this name stands for. Empty for a truly custom name such as "Palm Oil". */
export function builtInKeys(name: string): string[] {
  // "Dairy Products", "Milk Allergy" and "Milk/Dairy" are all just dairy.
  const parts = clean(name).split(/\s*(?:\/|&|\band\b)\s*/)
    .map(p => p.replace(/ (?:allerg(?:y|ies|ens?)|products?|intolerance|sensitivity|proteins?)$/, '').trim()).filter(Boolean);
  const keys = parts.map(p => ALIASES[p] ?? (ALLERGEN_SYNONYMS[p] ? [p] : []));
  return keys.length > 0 && keys.every(k => k.length > 0) ? [...new Set(keys.flat())] : [];
}

const NAMED = '(?:gluten|wheat|dairy|milk|lactose|casein|eggs?|(?:tree )?nuts?|peanuts?|soya?|sesame|fish|shellfish|sulphites?|sulfites?)';
// "gluten-free": the word is there to say the allergen is not. Not "egg free range" or "milk free from hormones".
const FREE = new RegExp(`\\b${NAMED}[ -]free\\b(?! (?:range|from|of)\\b)`, 'gi');
// "contains no peanuts", "free from milk, eggs and soy". Must end there: in "contains no nuts and milk powder" only the nuts are ruled out.
const NEGATED = new RegExp(`\\b(?:contains? no|do(?:es)? not contain(?: any)?|without(?: any)?|free (?:from|of)) ${NAMED}(?:(?:, ${NAMED})*,? (?:and|or) ${NAMED})?(?: products?)?(?= *(?:$|[^\\p{L} -]|(?:and|or)\\b))`, 'giu');
// "cannot guarantee free from nuts" and "not gluten free" mean the opposite.
const DOUBT = /\b(?:not|cannot|can't|cant|can not|isn't|aren't|won't|unable|unsuitable|never|guaranteed?|no longer)\b/i;

/** Remove "free from" claims, unless the sentence casts doubt on them. */
function stripClaims(sentence: string): string {
  const rest = sentence.replace(NEGATED, ' ').replace(FREE, ' ');
  return DOUBT.test(rest.replace(/\u2019/g, "'")) ? sentence : rest;
}

// These exceptions can hide a real allergen, so they only cover the plain ingredient:
// "almond milk" but not "almond milk chocolate", "almond butter" but not "almond butter cookies".
const ALONE = '(?= *(?:$|[^\\p{L} ]|(?:powder|extract|and|or)\\b))';
const VEGAN = '(?:vegan|plant based|dairy free|non dairy)';
const NOT_DAIRY = [
  /\b(?:cocoa|cacao|shea) butter\b/gu,
  new RegExp(`\\b(?:coconut|almond|cashew|hazelnut|peanut|nut|seed|sunflower|apple|kokum|mango|pumpkin) butter${ALONE}`, 'gu'),
  new RegExp(`\\b(?:coconut|almond|oat|rice|soya?|cashew|hemp|hazelnut|pea|macadamia|pistachio|walnut) milk${ALONE}`, 'gu'),
  new RegExp(`\\b(?:coconut|oat|soya?) cream${ALONE}`, 'gu'),
  /\bcream of tartar\b/g, /\bcream style corn\b/g, /\bbutter (?:beans?|lettuce)\b/g,
  new RegExp(`\\b${VEGAN} (?:(?:cheddar|mozzarella|parmesan|feta|cream|style) ){0,2}(?:butter|cheese|cream|milk|yogh?urt|mozzarella|cheddar|parmesan|feta)${ALONE}`, 'gu'),
];
const NOT_EGG = [/\b(?:vegan|egg free|eggless) (?:mayo(?:nnaise)?|aioli|meringue)\b/g, /\begg replacer\b/g];
const NOT_SEAFOOD = /\b(?:vegan|plant based) (?:tuna|fish|salmon|shrimp|prawns?|crab|worcestershire sauce|fish sauce)\b/g;
const CLEAN_SYNONYMS: Record<string, string[]> =
  Object.fromEntries(Object.entries(ALLERGEN_SYNONYMS).map(([k, words]) => [k, words.map(clean)]));
// "nuts" with no kind given. Named kinds are found by their own names.
const PLAIN_NUTS = /(?<!\p{L})(?<!(?:tree|pine|brazil|ground|monkey|beer|hickory|macadamia|shea|tiger|cashew|pistachio|almond|walnut|pecan|hazel|hazelnut|soya?|corn|kola|cola|betel|ginkgo) )nuts?(?!\p{L})/u;

function mentionsKey(prepared: string, key: string, trustClaims: boolean): boolean {
  let t = prepared;
  // Only oats described as gluten-free themselves. Gluten-free wheat starch is still wheat.
  if (key === 'gluten' && trustClaims && !DOUBT.test(t)) t = t.replace(/\bgluten free (?:(?:organic|rolled|whole|wholegrain|grain|steel|cut|jumbo) )*oats?(?: (?:flour|bran|flakes))?\b/g, ' ');
  // In "Contains: wheat soy milk" the words are a list, not "soy milk".
  if (key === 'dairy' && !/\b(?:contains?|allergens?|allergy)\b/.test(t)) for (const re of NOT_DAIRY) t = t.replace(re, ' ');
  if (key === 'eggs') for (const re of NOT_EGG) t = t.replace(re, ' ');
  if (key === 'tree nuts') t = t.replace(/\bwater chestnuts?\b|\b(?:kola|cola|corn|soya?) nuts?\b/g, ' ');
  if (key === 'molluscs') t = t.replace(/\boyster mushrooms?\b/g, ' ');
  if (key === 'fish' || key === 'shellfish') t = t.replace(NOT_SEAFOOD, ' ');
  // E322 is lecithin, usually from soy, unless the lecithin itself is named as something else.
  if (key === 'soy') t = t.replace(/\b(?:sunflower|rapeseed|canola) lecithins?[ (:]*e ?322\b|\be ?322[ ():]*(?:from )?(?:sunflower|rapeseed|canola)\b(?! oil)/g, ' ');
  if (trustClaims) t = stripClaims(t);
  if ((key === 'peanuts' || key === 'tree nuts') && PLAIN_NUTS.test(t)) return true;
  if (GROUPS.seafood.includes(key) && hasWord(t, 'seafood')) return true;
  if (key === 'molluscs' && hasWord(t, 'shellfish')) return true;
  return hasWord(t, key) || CLEAN_SYNONYMS[key].some(s => hasWord(t, s));
}

/**
 * Does this label text mention something the user avoids?
 * `trustClaims` is false when the surrounding sentence casts doubt on a "free from" claim.
 */
export function mentions(text: string, allergenName: string, trustClaims = true): boolean {
  const t = clean(text), n = clean(allergenName);
  if (n === '') return false;
  const keys = builtInKeys(n);
  if (keys.length > 0) return keys.some(k => mentionsKey(t, k, trustClaims));
  return hasWord(trustClaims ? stripClaims(t) : t, n);
}

function isExactly(term: string, key: string): boolean {
  if (GROUPS[term]?.includes(key)) return true;
  return [key, ...CLEAN_SYNONYMS[key]].some(s => singular(s) === singular(term));
}

// When the AI names a neighbouring allergen, treat it as a match rather than argue.
const NEIGHBOURS: Record<string, string[]> = { wheat: ['wheat', 'gluten'] };

/** Which of the user's names does this allergen term from the AI refer to? */
export function resolveTerm(term: string, userAllergens: string[]): string[] {
  const t = clean(term);
  const keysOf = (a: string) => builtInKeys(a).flatMap(k => NEIGHBOURS[k] ?? [k]);
  const exact = userAllergens.filter(a => singular(clean(a)) === singular(t) || keysOf(a).some(k => isExactly(t, k)));
  return exact.length > 0 ? exact : userAllergens.filter(a => mentions(t, a));
}

/** The whole term is a built-in allergen. "milk and huevo" is not: we only know half of it. */
export const isBuiltInTerm = (term: string) => Object.keys(ALLERGEN_SYNONYMS).some(k => isExactly(clean(term), k));

// Where a "may contain" statement starts. What comes before it is still an ingredient.
const PLACE = '(?:facility|facilities|factory|equipment|lines?|kitchen|bakery|premises|plant)';
const TRACE = new RegExp(`\\bmay (?:also )?contain|\\btraces? (?:of|amounts)|\\bcross[- ](?:contact|contamination)|\\b(?:made|produced|processed|packed|packaged|manufactured|prepared) (?:in|on)\\b(?=[^.;]*\\b${PLACE}\\b)|\\b(?:facility|factory) (?:that|which|also)`, 'i');

export interface TextHit { text: string; names: string[]; trace: boolean }

/** Find the user's allergens in label text: ingredient lines, translations and "may contain" statements. */
export function scanText(texts: string[], userAllergens: string[]): TextHit[] {
  return texts.flatMap(t => t.split(/[.;\n]+/)).flatMap(raw => {
    const sentence = stripClaims(raw);
    const trust = !DOUBT.test(sentence);
    const start = sentence.search(TRACE);
    const listed = start < 0 ? sentence : sentence.slice(0, start);
    // Split a list into ingredients, but keep brackets with the ingredient they belong to.
    const pieces = listed.split(/,(?![^(\[]*[)\]])/).map(text => ({ text, trace: false }));
    if (start >= 0) pieces.push({ text: sentence.slice(start), trace: true });
    return pieces.map(p => ({ ...p, text: p.text.trim(), names: userAllergens.filter(a => mentions(p.text, a, trust)) }));
  }).filter(h => h.names.length > 0);
}
