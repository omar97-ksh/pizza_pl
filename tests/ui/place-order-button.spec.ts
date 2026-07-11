import { test, expect } from '@playwright/test';
import { PizzaPage } from '../pages/PizzaPage';
import { EXPECTED_PIZZAS } from '../fixtures/selectors';

/**
 * "Place Order" button enable/disable rules.
 * The button is enabled only when there is BOTH a name and at least one pizza.
 *
 * TC:30 — Disabled on first load (no name, empty cart).
 * TC:31 — Name only, empty cart → stays disabled.
 * TC:32 — Pizzas only, blank name → stays disabled.
 * TC:33 — Name + at least one pizza → becomes enabled.
 */

let pizza: PizzaPage;

test.beforeEach(async ({ page }) => {
    pizza = new PizzaPage(page);
    await pizza.goto();
});

test('TC:30 - Place Order is disabled on first load', async () => {
    await expect(pizza.placeOrderButton).toBeDisabled();
});

test('TC:31 - name only (empty cart) keeps Place Order disabled', async () => {
    await pizza.fillName('Alice');
    await expect(pizza.placeOrderButton).toBeDisabled();
});

test('TC:32 - pizzas only (blank name) keeps Place Order disabled', async () => {
    await pizza.increaseQuantity(EXPECTED_PIZZAS[0]);
    await expect(pizza.placeOrderButton).toBeDisabled();
});

test('TC:33 - name plus a pizza enables Place Order', async () => {
    await pizza.fillName('Alice');
    await pizza.increaseQuantity(EXPECTED_PIZZAS[0]);
    await expect(pizza.placeOrderButton).toBeEnabled();
});
