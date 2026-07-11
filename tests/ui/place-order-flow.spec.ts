import { test, expect } from '@playwright/test';
import { PizzaPage } from '../pages/PizzaPage';
import { EXPECTED_PIZZAS } from '../fixtures/selectors';

/**
 * Placing an order end-to-end.
 *
 * TC:34 — Valid order shows a success message with the order id, clears the cart
 *         and name, and shows the new order's details automatically.
 * TC:35 — The freshly placed order shows status RECEIVED with the
 *         "Mark as Delivering" and "Cancel Order" buttons.
 * TC:36 — A simulated server failure while placing an order shows an error.
 */

let pizza: PizzaPage;

test.beforeEach(async ({ page }) => {
    pizza = new PizzaPage(page);
    await pizza.goto();
});

test('TC:34 - placing a valid order succeeds and clears the form', async () => {
    await pizza.placeOrder('Alice', [EXPECTED_PIZZAS[0]]);

    // Success notification mentions the new order id.
    await expect(pizza.notification).toContainText('Order placed successfully');
    await expect(pizza.notification).toContainText('Order ID:');

    // Cart and name are cleared.
    await expect(pizza.customerNameInput).toHaveValue('');
    await expect(pizza.emptyCartMessage).toBeVisible();
    await expect(pizza.totalItems).toHaveText('0');

    // The new order's details are shown automatically.
    await expect(pizza.orderDetails).toBeVisible();
    await expect(pizza.detailCustomer).toHaveText('Alice');
});

test('TC:35 - a placed order shows RECEIVED with Delivering and Cancel buttons', async () => {
    await pizza.placeOrder('Bob', [EXPECTED_PIZZAS[1]]);

    await expect(pizza.statusBadge).toHaveText('RECEIVED');
    await expect(pizza.actionButton(/Mark as Delivering/i)).toBeVisible();
    await expect(pizza.actionButton(/Cancel Order/i)).toBeVisible();
});

test('TC:36 - a server failure while placing an order shows an error', async ({ page }) => {
    // Intercept the create-order call and force a 500 so the UI hits its
    // error branch — no real server change needed.
    await page.route('**/api/orders', (route) => {
        if (route.request().method() === 'POST') {
            route.fulfill({
                status: 500,
                contentType: 'application/json',
                body: JSON.stringify({
                    success: false,
                    error: 'Internal server error',
                    message: 'Failed to create order',
                }),
            });
        } else {
            route.continue();
        }
    });

    await pizza.placeOrder('Alice', [EXPECTED_PIZZAS[0]]);

    await expect(pizza.notification).toContainText('Failed to place order');
});
