import { test, expect } from '@playwright/test';
import { PizzaPage } from '../pages/PizzaPage';
import { EXPECTED_PIZZAS } from '../fixtures/selectors';

/**
 * Cross-cutting / optional cases.
 *
 * TC:50 — Notifications disappear automatically after a few seconds (~3s).
 * TC:52 — Script-like text in the name field is handled safely (documents an
 *         XSS risk). The UI renders order details via innerHTML, so this test
 *         confirms an injected <script> does not execute.
 */

let pizza: PizzaPage;

test.beforeEach(async ({ page }) => {
    pizza = new PizzaPage(page);
    await pizza.goto();
});

test('TC:50 - notifications auto-dismiss after a few seconds', async () => {
    // Trigger an error notification (empty lookup) and confirm it appears...
    await pizza.lookupOrderButton.click();
    await expect(pizza.notification).toHaveClass(/show/);

    // ...then disappears on its own. The UI removes the "show" class after ~3s,
    // so allow a little margin for the timer + animation.
    await expect(pizza.notification).not.toHaveClass(/show/, { timeout: 5000 });
});

test('TC:52 - script-like text in the name field does not execute', async ({ page }) => {
    // Flag that a successful injection would flip. It must stay undefined.
    await page.addInitScript(() => {
        (window as unknown as { __xssExecuted?: boolean }).__xssExecuted = undefined;
    });

    const payload = '<script>window.__xssExecuted = true;<\/script>';
    await pizza.placeOrder(payload, [EXPECTED_PIZZAS[0]]);

    // The order details render (via innerHTML), but the injected script must not run.
    await expect(pizza.orderDetails).toBeVisible();
    const executed = await page.evaluate(
        () => (window as unknown as { __xssExecuted?: boolean }).__xssExecuted,
    );
    expect(executed).toBeFalsy();
});
