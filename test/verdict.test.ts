import test from 'node:test';
import assert from 'node:assert/strict';
import { finaliseResult } from '../src/lib/allergens.js';

const ai = (over: object) => ({
  productName: null, ingredients: ['sugar'], detectedAllergens: [], traceAllergens: [],
  originalLanguage: 'English', translation: null, ingredientsVisible: true, imageIssue: null,
  safetyRating: 'safe', nutritionalInfo: null, ...over,
});
const trace = (allergens: string[], warning = '') => ({ safetyRating: 'warning', traceAllergens: [{ allergens, warning }] });
const found = (ingredient: string, matchedAllergens: string[]) =>
  ({ safetyRating: 'danger', ingredients: [ingredient], detectedAllergens: [{ ingredient, matchedAllergens, explanation: '' }] });

const cases: [string, object, string[], string, string[]?][] = [
  ['clean label', {}, ['Peanuts'], 'safe'],
  ['"nuts" counts for tree nuts', trace(['nuts']), ['Tree Nuts'], 'warning', ['Tree Nuts']],
  ['"nuts" counts for peanuts too', trace(['nuts']), ['Peanuts', 'Tree Nuts'], 'warning', ['Peanuts', 'Tree Nuts']],
  ['singular "tree nut"', trace(['tree nut']), ['Tree Nuts'], 'warning', ['Tree Nuts']],
  ['crustaceans are shellfish', trace(['crustaceans']), ['Shellfish'], 'warning', ['Shellfish']],
  ['US spelling "sulfites"', trace(['sulfites']), ['Sulphites'], 'warning', ['Sulphites']],
  ['allergen only named in the warning text', trace([], 'May contain peanuts'), ['Peanuts'], 'warning', ['Peanuts']],
  ['crustacean extract', found('crustacean extract', ['Shellfish']), ['Shellfish'], 'danger', ['Shellfish']],
  ['AI trusted on ingredients we do not know', found('kamaboko', ['Fish']), ['Fish'], 'danger', ['Fish']],
  ['AI trusted on compound foods', found('nougat', ['Eggs']), ['Eggs'], 'danger', ['Eggs']],
  ['foreign ingredient, correct name', found('cacahuetes', ['Peanuts']), ['Peanuts'], 'danger', ['Peanuts']],
  ['foreign term we cannot place', found('cacahuetes', ['cacahuetes']), ['Peanuts'], 'unknown'],
  ['unplaceable trace warning', trace(['cacahuetes']), ['Peanuts'], 'unknown'],
  ['danger with nothing listed', { safetyRating: 'danger' }, ['Peanuts'], 'unknown'],
  ['warning with nothing listed', { safetyRating: 'warning' }, ['Peanuts'], 'unknown'],
  ['no ingredients read', { ingredients: [] }, ['Peanuts'], 'unknown'],
  ['unreadable photo', { ingredientsVisible: false, imageIssue: 'blurry', safetyRating: 'unknown' }, ['Peanuts'], 'unknown'],
  ['custom allergen', found('sustainable palm oil', ['palm oil']), ['Palm Oil'], 'danger', ['Palm Oil']],
  ['"nuts" only in the warning text', trace(['Peanuts'], 'May contain nuts'), ['Tree Nuts'], 'warning', ['Tree Nuts']],
  ['AI said safe despite a nut warning', { traceAllergens: [{ allergens: [], warning: 'May contain nuts' }] }, ['Tree Nuts'], 'warning', ['Tree Nuts']],
  ['half-understood term', { ...found('x', ['milk and huevo']) }, ['Eggs'], 'unknown'],
  ['plural only in the warning text', { traceAllergens: [{ allergens: [], warning: 'May contain soybeans' }] }, ['Soy'], 'warning', ['Soy']],
  // No false alarms where we can be certain
  ['someone else\'s allergen', found('milk', ['milk']), ['Peanuts'], 'safe'],
  ['almond listed without a match', found('almond', []), ['Peanuts'], 'safe'],
  ['unknown ingredient listed without a match', found('kamaboko', []), ['Fish'], 'unknown'],
  ['tree nut warning does not hit peanuts', trace(['tree nuts'], 'May contain tree nuts'), ['Peanuts'], 'safe'],
  ['nut-free facility', { traceAllergens: [{ allergens: [], warning: 'Made in a nut-free facility' }] }, ['Tree Nuts'], 'safe'],
  ['whey is not egg', found('whey (milk)', ['Eggs']), ['Eggs'], 'safe'],
  ['whey is relabelled as dairy', found('whey (milk)', ['Eggs']), ['Eggs', 'Dairy'], 'danger', ['Dairy']],
  ['peanut warning does not hit tree nuts', trace(['peanuts'], 'May contain peanuts'), ['Tree Nuts'], 'safe'],
];

for (const [name, over, user, rating, names] of cases) {
  test(name, () => {
    const r = finaliseResult(ai(over), user);
    assert.equal(r.safetyRating, rating);
    // This is the flag installed app versions act on.
    if (rating === 'unknown') assert.equal(r.ingredientsVisible, false);
    if (names) assert.deepEqual([...r.detectedAllergens.flatMap((d: any) => d.matchedAllergens), ...r.traceAllergens.flatMap((t: any) => t.allergens)], names);
  });
}

test('malformed entries do not crash', () => {
  const r = finaliseResult(ai({ detectedAllergens: [null, { matchedAllergens: 'x' }], traceAllergens: 'x', safetyRating: 'danger' }), ['Peanuts']);
  assert.equal(r.safetyRating, 'unknown');
});

test('random AI replies: anything flagged for this user never comes out safe', () => {
  const pick = <T>(xs: T[]) => xs[Math.floor(Math.random() * xs.length)];
  const user = ['Peanuts', 'Dairy', 'Tree Nuts', 'Shellfish', 'Palm Oil'];
  const words = ['sugar', 'kamaboko', 'nuts', 'leche', 'x', '', 'sauce (unknown)'];
  for (let i = 0; i < 20000; i++) {
    const direct = Math.random() < 0.5;
    const over = direct
      ? { detectedAllergens: [{ ingredient: pick(words), matchedAllergens: [pick(user)], explanation: '' }] }
      : { traceAllergens: [{ allergens: [pick(user)], warning: pick(words) }] };
    const r = finaliseResult(ai({ ...over, originalLanguage: pick(['English', 'Spanish']), safetyRating: pick(['safe', 'warning', 'danger', 'unknown']) }), user);
    assert.notEqual(r.safetyRating, 'safe', JSON.stringify(over));
  }
});
