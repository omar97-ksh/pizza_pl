import { test, expect } from '@playwright/test';
import { PizzaPage } from '../pages/PizzaPage';
import { createOrderAndGetId, updateOrder } from '../fixtures/helpers';
import { VALID_ORDER } from '../fixtures/selectors';

/**
 * Status-transition buttons in the order details.
 *
 * Each test creates its OWN fresh order via the API (and sets a starting status
 * when needed) so it never disturbs the shared seeds or other parallel tests.
 *
 * TC:42 — RECEIVED → click "Mark as Delivering" → status DELIVERING, now shows
 *         "Mark as Delivered".
 * TC:43 — DELIVERING → click "Mark as Delivered" → status DELIVERED, no buttons.
 * TC:44 — RECEIVED → click "Cancel Order" → status CANCELED, no buttons.
 * TC:45 — A DELIVERED / CANCELED order shows no action buttons.
 */

let pizza: PizzaPage;

test.beforeEach(async ({ page }) => {
    pizza = new PizzaPage(page);
    await pizza.goto();
});

test('TC:42 - RECEIVED order can be marked as Delivering', async ({ request }) => {
    const id = await createOrderAndGetId(request, VALID_ORDER); // starts RECEIVED
    await pizza.lookupOrder(id);

    await pizza.actionButton(/Mark as Delivering/i).click();

    await expect(pizza.statusBadge).toHaveText('DELIVERING');
    await expect(pizza.actionButton(/Mark as Delivered/i)).toBeVisible();
});

test('TC:43 - DELIVERING order can be marked as Delivered', async ({ request }) => {
    const id = await createOrderAndGetId(request, VALID_ORDER);
    await updateOrder(request, id, { status: 'DELIVERING' }); // move to DELIVERING first
    await pizza.lookupOrder(id);

    await pizza.actionButton(/Mark as Delivered/i).click();

    await expect(pizza.statusBadge).toHaveText('DELIVERED');
    await expect(pizza.actionButtons).toHaveCount(0);
});

test('TC:44 - RECEIVED order can be canceled', async ({ request }) => {
    const id = await createOrderAndGetId(request, VALID_ORDER); // starts RECEIVED
    await pizza.lookupOrder(id);

    await pizza.actionButton(/Cancel Order/i).click();

    await expect(pizza.statusBadge).toHaveText('CANCELED');
    await expect(pizza.actionButtons).toHaveCount(0);
});

test('TC:45 - a DELIVERED order shows no action buttons', async ({ request }) => {
    const id = await createOrderAndGetId(request, VALID_ORDER);
    await updateOrder(request, id, { status: 'DELIVERED' });
    await pizza.lookupOrder(id);

    await expect(pizza.statusBadge).toHaveText('DELIVERED');
    await expect(pizza.actionButtons).toHaveCount(0);
});
