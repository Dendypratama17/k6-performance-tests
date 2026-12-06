import { sleep } from 'k6';
import { thresholds, profiles } from '../lib/config.js';
import { browseQuotes, getRecommendation, unauthenticatedIsRejected } from '../lib/pizza.js';
import { summarize } from '../lib/summary.js';

const PROFILE = __ENV.PROFILE || 'smoke';
if (!profiles[PROFILE]) throw new Error(`Unknown PROFILE "${PROFILE}". Use: ${Object.keys(profiles).join(', ')}`);

export const options = {
  scenarios: { [PROFILE]: profiles[PROFILE] },
  thresholds,
  tags: { profile: PROFILE },
};

// Weighted mix of real customer preferences.
const restrictionsPool = [
  { maxCaloriesPerSlice: 1000, mustBeVegetarian: false, excludedIngredients: [], excludedTools: [], maxNumberOfToppings: 5, minNumberOfToppings: 2 },
  { maxCaloriesPerSlice: 700, mustBeVegetarian: true, excludedIngredients: [], excludedTools: [], maxNumberOfToppings: 4, minNumberOfToppings: 2 },
  { maxCaloriesPerSlice: 1000, mustBeVegetarian: false, excludedIngredients: ['Pepperoni'], excludedTools: ['Knife'], maxNumberOfToppings: 6, minNumberOfToppings: 3 },
];

/** One iteration = one user session: browse, ask for a pizza, think, maybe ask again. */
export default function () {
  browseQuotes();
  sleep(1);

  const pick = restrictionsPool[Math.floor(Math.random() * restrictionsPool.length)];
  getRecommendation(pick);
  sleep(Math.random() * 2 + 1);

  if (__ITER % 10 === 0) unauthenticatedIsRejected();
}

export function handleSummary(data) {
  return summarize(data, PROFILE);
}
