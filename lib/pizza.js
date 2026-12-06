import http from 'k6/http';
import { check, group } from 'k6';
import { Trend, Counter } from 'k6/metrics';
import { BASE_URL, TOKEN } from './config.js';

export const recommendationCalories = new Trend('recommendation_calories');
export const vegetarianPizzas = new Counter('vegetarian_pizzas');

const jsonHeaders = { 'Content-Type': 'application/json', Authorization: `token ${TOKEN}` };

export function browseQuotes() {
  group('browse quotes', () => {
    const res = http.get(`${BASE_URL}/api/quotes`, { tags: { endpoint: 'quotes' } });
    check(res, {
      'quotes: status 200': (r) => r.status === 200,
      'quotes: non-empty list': (r) => (r.json('quotes') || []).length > 0,
    });
  });
}

export function getRecommendation(restrictions) {
  let pizza;
  group('get recommendation', () => {
    const res = http.post(`${BASE_URL}/api/pizza`, JSON.stringify(restrictions), {
      headers: jsonHeaders,
      tags: { endpoint: 'recommendation' },
    });
    pizza = res.status === 200 ? res.json() : null;
    check(res, {
      'pizza: status 200': (r) => r.status === 200,
      'pizza: has a name': () => !!(pizza && pizza.pizza && pizza.pizza.name),
      'pizza: excluded ingredients absent': () =>
        !!pizza && pizza.pizza.ingredients.every((i) => !restrictions.excludedIngredients.includes(i.name)),
      'pizza: excluded tool not used': () => !!pizza && !restrictions.excludedTools.includes(pizza.pizza.tool),
      'pizza: within calorie limit': () => !!pizza && pizza.calories <= restrictions.maxCaloriesPerSlice,
      'pizza: vegetarian when required': () =>
        !!pizza && (!restrictions.mustBeVegetarian || pizza.vegetarian === true),
    });
    if (pizza) {
      recommendationCalories.add(pizza.calories);
      if (pizza.vegetarian) vegetarianPizzas.add(1);
    }
  });
  return pizza;
}

export function unauthenticatedIsRejected() {
  group('auth negative', () => {
    const res = http.post(`${BASE_URL}/api/pizza`, '{}', {
      headers: { 'Content-Type': 'application/json' },
      tags: { endpoint: 'recommendation_noauth' },
      responseCallback: http.expectedStatuses(401),
    });
    check(res, { 'no token: 401': (r) => r.status === 401 });
  });
}
