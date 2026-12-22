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
  ['whey', 'Dairy Products'], ['butter', 'Milk/Dairy'], ['milk', 'Milk Allergy'], ['contains no nuts, milk', 'Dairy'], ['cashew nuts', 'Tree Nuts'], ['E322', 'Soy'],
];
const NO: [string, string][] = [
  ['gluten-free oats', 'Gluten'], ['gluten free rice flour', 'Gluten'], ['wheat-free tamari', 'Gluten'], ['dairy-free chocolate', 'Dairy'], ['vegan butter', 'Dairy'], ['vegan cheese', 'Dairy'], ['hazelnut milk', 'Dairy'],
  ['pea milk', 'Dairy'], ['coconut butter', 'Dairy'], ['butter beans', 'Dairy'], ['cocoa butter', 'Dairy'], ['egg-free mayonnaise', 'Eggs'], ['vegan mayonnaise', 'Eggs'], ['eggplant', 'Eggs'], ['water chestnuts', 'Tree Nuts'],
  ['oyster mushrooms', 'Molluscs'], ['nutmeg', 'Nuts'], ['buckwheat', 'Wheat'], ['tree nuts', 'Peanuts'], ['rye', 'Wheat'], ['sugar', ''],
  ['roasted cashew nuts', 'Peanuts'], ['pistachio nuts', 'Peanuts'], ['kola nut extract', 'Peanuts'], ['kola nut extract', 'Tree Nuts'], ['soy nuts', 'Tree Nuts'], ['corn nuts', 'Peanuts'],
  ['Contains no peanuts', 'Peanuts'], ['Does not contain milk', 'Dairy'], ['Without gluten', 'Gluten'], ['Free from milk, eggs and peanuts', 'Peanuts'],
  ['lecithins (E322) (sunflower)', 'Soy'], ['vegan worcestershire sauce', 'Fish'], ['vegan cheddar cheese', 'Dairy'], ['mango butter', 'Dairy'], ['cream style corn', 'Dairy'], ['egg replacer', 'Eggs'], ['E2201', 'Sulphites'],
  ['sunflower lecithin (E322)', 'Soy'], ['E322 from rapeseed', 'Soy'], ['Contains no nuts and milk powder', 'Tree Nuts'], ['soy milk (water, soybeans)', 'Dairy'], ['nut-free', 'Peanuts'],
];
for (const [text, name] of YES) test(`"${text}" counts for ${name}`, () => assert.equal(mentions(text, name), true));
for (const [text, name] of NO) test(`"${text}" does not count for ${name || 'a blank name'}`, () => assert.equal(mentions(text, name), false));

test('"may contain" does not downgrade the ingredients before it', () => {
  const kinds = (t: string) => scanText([t], ['Peanuts', 'Dairy']).map(h => `${h.names}:${h.trace}`);
  assert.deepEqual(kinds('Sugar, peanuts, salt, may contain milk'), ['Peanuts:false', 'Dairy:true']);
  assert.deepEqual(kinds('Milk powder produced in a factory in Ireland'), ['Dairy:false']);
  assert.deepEqual(kinds('Made in a facility that also processes peanuts'), ['Peanuts:true']);
  assert.deepEqual(kinds('Made in Italy with milk'), ['Dairy:false']);
  assert.deepEqual(kinds('This cannot be guaranteed, nut free'), ['Peanuts:false']);
  assert.deepEqual(kinds('Free from milk, eggs and peanuts'), []);
});
