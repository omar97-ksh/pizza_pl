import { test, expect } from '@playwright/test';
import { PizzaPage } from '../pages/PizzaPage';
import { EXPECTED_PIZZAS } from '../fixtures/selectors';

/**
 * Cart behaviour tests.
 *
 * TC:26 — "+" raises the quantity, adds the pizza to the cart, and updates the total.
 * TC:27 — "−" lowers the quantity; reaching zero removes it and shows the empty message.
 * TC:28 — Several different pizzas all appear with the correct total count.
 * TC:29 — "Remove" clears a cart item and resets its menu quantity to zero.
 */

let pizza: PizzaPage;

test.beforeEach(async ({ page }) => {
    pizza = new PizzaPage(page);
    await pizza.goto();
});

test('TC:26 - clicking + adds the pizza to the cart and updates the total', async () => {
    const name = EXPECTED_PIZZAS[0];
    await pizza.increaseQuantity(name);

    // Menu quantity went up.
    await expect(pizza.menuQuantity(name)).toHaveText('1');
    // Pizza appears in the cart.
    await expect(pizza.cartRow(name)).toBeVisible();
    // Total items count updated.
    await expect(pizza.totalItems).toHaveText('1');
});

test('TC:27 - lowering quantity to zero removes the item and shows the empty cart message', async () => {
    const name = EXPECTED_PIZZAS[0];

    await pizza.increaseQuantity(name);
    await expect(pizza.cartRow(name)).toBeVisible();

    // Back down to zero.
    await pizza.decreaseQuantity(name);

    await expect(pizza.cartRow(name)).toHaveCount(0);
    await expect(pizza.emptyCartMessage).toBeVisible();
    await expect(pizza.totalItems).toHaveText('0');
});

test('TC:28 - several pizzas appear in the cart with the correct total count', async () => {
    // Add: 1 of pizza[0], 2 of pizza[1], 1 of pizza[2]  → total 4 items.
    await pizza.increaseQuantity(EXPECTED_PIZZAS[0]);
    await pizza.increaseQuantity(EXPECTED_PIZZAS[1]);
    await pizza.increaseQuantity(EXPECTED_PIZZAS[1]);
    await pizza.increaseQuantity(EXPECTED_PIZZAS[2]);

    await expect(pizza.cartRow(EXPECTED_PIZZAS[0])).toBeVisible();
    await expect(pizza.cartRow(EXPECTED_PIZZAS[1])).toBeVisible();
    await expect(pizza.cartRow(EXPECTED_PIZZAS[2])).toBeVisible();
    await expect(pizza.totalItems).toHaveText('4');
});

test('TC:29 - Remove clears the cart item and resets the menu quantity', async () => {
    const name = EXPECTED_PIZZAS[0];

    await pizza.increaseQuantity(name);
    await pizza.increaseQuantity(name);
    await expect(pizza.menuQuantity(name)).toHaveText('2');

    await pizza.removeFromCart(name);

    await expect(pizza.cartRow(name)).toHaveCount(0);
    await expect(pizza.menuQuantity(name)).toHaveText('0');
    await expect(pizza.emptyCartMessage).toBeVisible();
});
