import test from 'node:test';
import assert from 'node:assert/strict';
import { mentions } from '../src/lib/matching.js';

const YES: [string, string][] = [
  ['mozzarella', 'Dairy'], ['milkfat', 'Dairy'], ['almond milk chocolate', 'Dairy'], ['oat-milk chocolate', 'Dairy'], ['lactose-free milk', 'Dairy'], ['cocoa butter (milk)', 'Dairy'], ['crème fraîche', 'Dairy'],
  ['oat bran', 'Gluten'], ['wholewheat flour', 'Gluten'], ['gluten-free wheat starch', 'Gluten'], ['filberts', 'Tree Nuts'], ['tree-nuts', 'Tree Nuts'], ['crawfish', 'Shellfish'], ['calamari', 'Molluscs'], ['soymilk', 'Soy'],
  ['whey powder', 'Milk'], ['almonds', 'Nuts'], ['peanuts', 'Nuts'], ['mayonnaise', 'Egg'], ['semolina', 'Wheat'], ['sodium metabisulfite', 'Sulfites'], ['shrimp', 'Crustaceans'],
  ['tomato paste', 'Tomatoes'], ['potato starch', 'Potatoes'], ['strawberry puree', 'Strawberries'], ['strawberries', 'Strawberry'], ['almond milk', 'Tree Nuts'], ['MSG', 'msg'],
];
const NO: [string, string][] = [
  ['gluten-free oats', 'Gluten'], ['gluten free rice flour', 'Gluten'], ['wheat-free tamari', 'Gluten'], ['dairy-free chocolate', 'Dairy'], ['vegan butter', 'Dairy'], ['vegan cheese', 'Dairy'], ['hazelnut milk', 'Dairy'],
  ['pea milk', 'Dairy'], ['coconut butter', 'Dairy'], ['butter beans', 'Dairy'], ['cocoa butter', 'Dairy'], ['egg-free mayonnaise', 'Eggs'], ['vegan mayonnaise', 'Eggs'], ['eggplant', 'Eggs'], ['water chestnuts', 'Tree Nuts'],
  ['oyster mushrooms', 'Molluscs'], ['nutmeg', 'Nuts'], ['buckwheat', 'Wheat'], ['tree nuts', 'Peanuts'], ['rye', 'Wheat'], ['sugar', ''],
];
for (const [text, name] of YES) test(`"${text}" counts for ${name}`, () => assert.equal(mentions(text, name), true));
for (const [text, name] of NO) test(`"${text}" does not count for ${name || 'a blank name'}`, () => assert.equal(mentions(text, name), false));
