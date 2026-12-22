import test from 'node:test';
import assert from 'node:assert/strict';
import { mentions, scanText } from '../src/lib/matching.js';

const YES: [string, string][] = [
  ['mozzarella', 'Dairy'], ['milkfat', 'Dairy'], ['almond milk chocolate', 'Dairy'], ['oat-milk chocolate', 'Dairy'], ['lactose-free milk', 'Dairy'], ['cocoa butter (milk)', 'Dairy'], ['crème fraîche', 'Dairy'],
  ['oat bran', 'Gluten'], ['wholewheat flour', 'Gluten'], ['gluten-free wheat starch', 'Gluten'], ['filberts', 'Tree Nuts'], ['tree-nuts', 'Tree Nuts'], ['crawfish', 'Shellfish'], ['calamari', 'Molluscs'], ['soymilk', 'Soy'],
  ['whey powder', 'Milk'], ['almonds', 'Nuts'], ['peanuts', 'Nuts'], ['mayonnaise', 'Egg'], ['semolina', 'Wheat'], ['sodium metabisulfite', 'Sulfites'], ['shrimp', 'Crustaceans'],
  ['tomato paste', 'Tomatoes'], ['potato starch', 'Potatoes'], ['strawberry puree', 'Strawberries'], ['strawberries', 'Strawberry'], ['almond milk', 'Tree Nuts'], ['MSG', 'msg'],
  ['Milk¹', 'Dairy'], ['Milk10%', 'Dairy'], ['MILK3.5%', 'Dairy'], ['Recaldent™', 'Dairy'], ['含有花生和牛奶', '花生'], ['탈지우유', '우유'], ['含milk粉', 'Dairy'],
  ['Egg free range', 'Eggs'], ['Milk free from rBST', 'Dairy'], ['Fish free of bones', 'Fish'], ['hazelnut yogurt', 'Dairy'], ['coconut yoghurt', 'Dairy'], ['hazelnut milk couverture', 'Dairy'], ['almond butter cookies', 'Dairy'],
  ['gluten free bread mix (rice flour, oats)', 'Gluten'], ['nuts', 'Peanuts'], ['mixed nuts', 'Tree Nuts'], ['E-220', 'Sulphites'], ['INS 220', 'Sulphites'], ['soyabean oil', 'Soy'], ['wheatflour', 'Gluten'], ['eggwhite', 'Eggs'], ['clams', 'Shellfish'],
  ['We cannot guarantee that this product is free from nuts', 'Tree Nuts'], ['This product cannot be guaranteed nut free', 'Peanuts'], ['Not gluten free', 'Gluten'], ['Not suitable for gluten-free diets', 'Gluten'],
  ['Not produced in a nut free factory', 'Tree Nuts'], ['May not be free from sesame', 'Sesame'], ['We can’t guarantee it is milk free', 'Dairy'],
  ['Contains: Soya - Milk', 'Dairy'], ['Contains: Almond – Milk', 'Dairy'], ['May contain: soy - milk', 'Dairy'], ['Contains: Peanut - Butter', 'Dairy'], ['CONTAINS: WHEAT SOY MILK', 'Dairy'],
  ['Free from gluten and milk powder', 'Dairy'], ['Contains no nuts and milk powder', 'Dairy'], ['Made without gluten, soy and egg yolk', 'Eggs'],
  ['margarine (sunflower oil, palm oil, emulsifier E322)', 'Soy'], ['cocoa mass, sunflower oil, emulsifiers: E322, E476', 'Soy'], ['E322, sunflower oil', 'Soy'], ['大豆E322', 'Soy'],
  ['Gluten free - No', 'Gluten'], ['Gluten free: ✗', 'Gluten'], ['Gluten free: false', 'Gluten'], ['Gluten free | No', 'Gluten'], ['Dairy-free cheese (contains milk)', 'Dairy'], ['Not dairy free cheese', 'Dairy'],
  ['This product is nut free but we cannot guarantee it', 'Peanuts'], ['oat milk (contains milk)', 'Dairy'], ['Milk free of antibiotics', 'Dairy'],
  ['eggs free run', 'Eggs'], ['with or without nuts', 'Peanuts'], ['Avoid if you require a nut free diet', 'Peanuts'], ['No nut free claim is made', 'Peanuts'], ['only sometimes nut free', 'Peanuts'], ['Warning: wheat soy milk', 'Dairy'],
  ['Eggs free-range', 'Eggs'], ['EGG FREE-RANGE', 'Eggs'], ['whole egg free-range (12%)', 'Eggs'], ['Eggs - free range', 'Eggs'], ['free-range eggs', 'Eggs'], ['Milk free-from hormones', 'Dairy'],
  ['Gluten free: No', 'Gluten'], ['Nut free: no, vegan: yes', 'Tree Nuts'], ['Our bakery is neither nut free nor gluten free', 'Gluten'], ['Our bakery is neither nut free nor gluten free', 'Peanuts'], ['Non gluten free', 'Gluten'],
  ["We don't claim to be nut free", 'Peanuts'], ["Unfortunately we couldn't make this dairy free", 'Dairy'], ['It is impossible to ensure a nut free environment', 'Tree Nuts'], ['Nut free. This is not guaranteed', 'Tree Nuts'],
  ['Contains no nuts but not suitable for nut allergy sufferers', 'Peanuts'], ['Contains egg, wheat soy milk', 'Dairy'], ['Soya- Milk', 'Dairy'], ['Soya -Milk', 'Dairy'], ['Contains:\nsoy milk', 'Dairy'],
  ['whey', 'Dairy Products'], ['butter', 'Milk/Dairy'], ['milk', 'Milk Allergy'], ['contains no nuts, milk', 'Dairy'], ['cashew nuts', 'Tree Nuts'], ['E322', 'Soy'],
];
const NO: [string, string][] = [
  ['gluten-free oats', 'Gluten'], ['gluten free rice flour', 'Gluten'], ['wheat-free tamari', 'Gluten'], ['dairy-free chocolate', 'Dairy'], ['vegan butter', 'Dairy'], ['vegan cheese', 'Dairy'], ['hazelnut milk', 'Dairy'],
  ['pea milk', 'Dairy'], ['coconut butter', 'Dairy'], ['butter beans', 'Dairy'], ['cocoa butter', 'Dairy'], ['egg-free mayonnaise', 'Eggs'], ['vegan mayonnaise', 'Eggs'], ['eggplant', 'Eggs'], ['water chestnuts', 'Tree Nuts'],
  ['oyster mushrooms', 'Molluscs'], ['nutmeg', 'Nuts'], ['buckwheat', 'Wheat'], ['tree nuts', 'Peanuts'], ['rye', 'Wheat'], ['sugar', ''],
  ['roasted cashew nuts', 'Peanuts'], ['pistachio nuts', 'Peanuts'], ['kola nut extract', 'Peanuts'], ['kola nut extract', 'Tree Nuts'], ['soy nuts', 'Tree Nuts'], ['corn nuts', 'Peanuts'],
  ['Contains no peanuts', 'Peanuts'], ['Does not contain milk', 'Dairy'], ['Without gluten', 'Gluten'], ['Free from milk, eggs and peanuts', 'Peanuts'],
  ['lecithins (E322) (sunflower)', 'Soy'], ['vegan worcestershire sauce', 'Fish'], ['vegan cheddar cheese', 'Dairy'], ['mango butter', 'Dairy'], ['cream style corn', 'Dairy'], ['egg replacer', 'Eggs'], ['E2201', 'Sulphites'],
  ['Dairy-free yogurt alternative', 'Dairy'], ['Free from: milk, eggs', 'Dairy'], ['Free from: milk, eggs and soy', 'Eggs'], ['Gluten free, nut free', 'Gluten'], ['Gluten free: yes', 'Gluten'],
  ['dairy free butter', 'Dairy'], ['dairy-free cheese', 'Dairy'], ['gluten free rolled oats', 'Gluten'], ['dark chocolate (contains cocoa butter, sugar)', 'Dairy'], ['Contains peanut butter', 'Dairy'], ['Contains: coconut milk', 'Dairy'],
  ['soy milk (contains soybeans, water)', 'Dairy'], ['vegan butter (contains soy)', 'Dairy'], ['Guaranteed gluten free', 'Gluten'], ['Gluten free, not tested on animals', 'Gluten'], ['Gluten-free, do not microwave', 'Gluten'],
  ['Dairy free - do not refrigerate', 'Dairy'], ['Contains no milk ingredients', 'Dairy'], ['free from dairy ingredients', 'Dairy'], ['does not contain nut ingredients', 'Peanuts'], ['does not contain nuts, does not contain milk', 'Dairy'],
  ['sunflower lecithin (E322)', 'Soy'], ['E322 from rapeseed', 'Soy'], ['Contains no nuts and milk powder', 'Tree Nuts'], ['soy milk (water, soybeans)', 'Dairy'], ['nut-free', 'Peanuts'],
];
for (const [text, name] of YES) test(`"${text}" counts for ${name}`, () => assert.equal(mentions(text, name), true));
for (const [text, name] of NO) test(`"${text}" does not count for ${name || 'a blank name'}`, () => assert.equal(mentions(text, name), false));

// The same phrases as they arrive in a scan, inside a longer label.
const found = (t: string, name: string) => scanText([t], [name]).length > 0;
for (const [text, name] of YES) test(`scan finds ${name} in "${text}"`, () => {
  assert.equal(found(text, name), true);
  assert.equal(found(`Sugar, ${text}`, name), true);
});
for (const [text, name] of NO.filter(([, n]) => n)) test(`scan has no ${name} in "${text}"`, () => assert.equal(found(text, name), false));
test('ingredients next to a claim are still read', () => {
  assert.equal(found('Free from milk, eggs and soy. Ingredients: sugar, whey', 'Dairy'), true);
  assert.equal(found('Free from gluten. Milk chocolate', 'Dairy'), true);
  assert.equal(found('Wheat flour, eggs free-range, sugar', 'Eggs'), true);
  assert.equal(found('Free from peanuts, milk, sugar', 'Dairy'), true);
});

test('"may contain" does not downgrade the ingredients before it', () => {
  const kinds = (t: string) => scanText([t], ['Peanuts', 'Dairy']).map(h => `${h.names}:${h.trace}`);
  assert.deepEqual(kinds('Sugar, peanuts, salt, may contain milk'), ['Peanuts:false', 'Dairy:true']);
  assert.deepEqual(kinds('Milk powder produced in a factory in Ireland'), ['Dairy:false']);
  assert.deepEqual(kinds('Made in a facility that also processes peanuts'), ['Peanuts:true']);
  assert.deepEqual(kinds('Made in Italy with milk'), ['Dairy:false']);
  assert.deepEqual(kinds('This cannot be guaranteed, nut free'), ['Peanuts:false']);
  assert.deepEqual(kinds('Free from milk, eggs and peanuts'), []);
});
