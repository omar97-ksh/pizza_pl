import { test, expect } from '@playwright/test';
import { PizzaPage } from '../pages/PizzaPage';
import { SEEDED_ORDERS } from '../fixtures/selectors';

/**
 * Order lookup in the "Order Management" section.
 *
 * These tests only READ seeded orders (they never change them), so they are
 * safe to run in parallel.
 *
 * TC:37 — A valid order shows its id, customer, status, and pizza list.
 * TC:38 — Pressing Enter in the id field runs the lookup.
 * TC:39 — Looking up with an empty field shows an "enter an order ID" error.
 * TC:40 — A non-existent id shows a "not found" error and no details.
 * TC:41 — The status badge uses the correct style class for the status.
 */

let pizza: PizzaPage;

test.beforeEach(async ({ page }) => {
    pizza = new PizzaPage(page);
    await pizza.goto();
});

test('TC:37 - a valid order shows its id, customer, status, and pizzas', async () => {
    await pizza.lookupOrder(SEEDED_ORDERS.received);

    await expect(pizza.orderDetails).toBeVisible();
    await expect(pizza.detailOrderId).toHaveText(SEEDED_ORDERS.received);
    await expect(pizza.detailCustomer).toHaveText('John Doe');
    await expect(pizza.statusBadge).toHaveText('RECEIVED');
    // order-001 is seeded with 2 pizza lines.
    await expect(pizza.detailContents).toHaveCount(2);
});

test('TC:38 - pressing Enter runs the lookup', async () => {
    await pizza.lookupOrderWithEnter(SEEDED_ORDERS.received);

    await expect(pizza.orderDetails).toBeVisible();
    await expect(pizza.detailOrderId).toHaveText(SEEDED_ORDERS.received);
});

test('TC:39 - looking up with an empty field shows an error', async () => {
    await pizza.lookupOrderButton.click();

    await expect(pizza.notification).toContainText('Please enter an order ID');
    await expect(pizza.orderDetails).toBeHidden();
});

test('TC:40 - a non-existent id shows a not-found error and no details', async () => {
    await pizza.lookupOrder('order-not-real');

    await expect(pizza.notification).toContainText('Order not found');
    await expect(pizza.orderDetails).toBeHidden();
});

test('TC:41 - the status badge uses the correct style class', async () => {
    // RECEIVED order → status-received class.
    await pizza.lookupOrder(SEEDED_ORDERS.received);
    await expect(pizza.statusBadge).toHaveClass(/status-received/);

    // DELIVERED order → status-delivered class.
    await pizza.lookupOrder(SEEDED_ORDERS.delivered);
    await expect(pizza.statusBadge).toHaveClass(/status-delivered/);
});
