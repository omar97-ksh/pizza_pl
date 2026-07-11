import { test, expect } from '@playwright/test';
import { PizzaPage } from '../pages/PizzaPage';
import { EXPECTED_PIZZAS, PLACEHOLDER_PREFIX, SELECTORS as S } from '../fixtures/selectors';

/**
 * Menu section UI tests.
 *
 * TC:23 — Header and all three sections (Menu, Your Order, Order Management) are shown.
 * TC:24 — Exactly 5 pizza cards, each with a name, description, and quantity controls.
 * TC:25 — Each pizza image loads, or a placeholder image is shown if the image is missing.
 *
 * The app server is started automatically by Playwright's `webServer` config
 * (see playwright.config.ts); tests navigate using the configured `baseURL`.
 */

let pizza: PizzaPage;

test.beforeEach(async ({ page }) => {
    pizza = new PizzaPage(page);
    await pizza.goto();
    // Menu is loaded asynchronously from the API; wait for all cards to render.
    await expect(pizza.menuItems).toHaveCount(5);
});

// TC:23 — header and the three main sections are shown.
test('TC:23 - shows the header and all three sections', async ({ page }) => {
    await expect(pizza.headerTitle).toHaveText('🍕 Awesome Pizza');

    await expect(page.locator(`${S.menuSection} h2`)).toHaveText("Today's Menu");
    await expect(page.locator(`${S.orderSection} h2`)).toHaveText('Your Order');
    await expect(page.locator(`${S.ordersSection} h2`)).toHaveText('Order Management');

    await expect(page.locator(S.menuSection)).toBeVisible();
    await expect(page.locator(S.orderSection)).toBeVisible();
    await expect(page.locator(S.ordersSection)).toBeVisible();
});

// TC:24 — exactly 5 pizza cards, each with name, description, and quantity controls.
test('TC:24 - shows exactly 5 pizza cards each with name, description, and quantity controls', async () => {
    const cards = pizza.menuItems;
    await expect(cards).toHaveCount(5);

    const count = await cards.count();
    for (let i = 0; i < count; i++) {
        const card = cards.nth(i);

        // Name (non-empty)
        const name = card.locator(S.menuItemName);
        await expect(name).toBeVisible();
        await expect(name).not.toHaveText('');

        // Description (non-empty)
        const description = card.locator(S.menuItemDescription);
        await expect(description).toBeVisible();
        await expect(description).not.toHaveText('');

        // Quantity controls: − button, quantity display, + button.
        const controls = card.locator(S.quantityControls);
        await expect(controls).toBeVisible();
        await expect(controls.locator(S.quantityButton)).toHaveCount(2);
        await expect(controls.locator(S.quantityDisplay)).toHaveText('0');
    }

    // The rendered names match the expected menu.
    await expect(cards.locator(S.menuItemName)).toHaveText(EXPECTED_PIZZAS);
});

// TC:25 — each pizza image loads, or the placeholder image is shown when missing.
test('TC:25 - each pizza image loads or falls back to the placeholder', async () => {
    const images = pizza.menuItems.locator(S.menuItemImage);
    await expect(images).toHaveCount(5);

    const count = await images.count();
    for (let i = 0; i < count; i++) {
        const img = images.nth(i);

        // Every card image has an alt text describing the pizza.
        await expect(img).toHaveAttribute('alt', EXPECTED_PIZZAS[i]);

        // Wait for the image to finish loading (either the real asset or the
        // onerror placeholder). `complete` is true once the browser is done.
        await expect
            .poll(async () => img.evaluate((el: HTMLImageElement) => el.complete))
            .toBe(true);

        const { naturalWidth, src } = await img.evaluate((el: HTMLImageElement) => ({
            naturalWidth: el.naturalWidth,
            src: el.currentSrc || el.src,
        }));

        const loadedRealImage = naturalWidth > 0;
        const showsPlaceholder = src.startsWith(PLACEHOLDER_PREFIX);

        // Pass if the real image rendered, or the placeholder was substituted.
        expect(
            loadedRealImage || showsPlaceholder,
            `Image ${i} (${EXPECTED_PIZZAS[i]}) neither loaded nor fell back to placeholder (src=${src})`,
        ).toBeTruthy();
    }
});
