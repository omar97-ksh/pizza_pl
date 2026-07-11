import { test, expect } from '@playwright/test';
import { PizzaPage } from '../pages/PizzaPage';

/**
 * Theme toggle + persistence.
 *
 * TC:46 — Toggle switches to dark mode; the icon becomes the sun (☀️).
 * TC:47 — Toggling again switches back to light mode; the icon becomes the moon (🌙).
 * TC:48 — After switching to dark mode and reloading, dark mode is still applied.
 */

let pizza: PizzaPage;

test.beforeEach(async ({ page }) => {
    pizza = new PizzaPage(page);
    await pizza.goto();
});

test('TC:46 - toggling switches to dark mode and shows the sun icon', async () => {
    expect(await pizza.isDarkMode()).toBe(false); // starts light

    await pizza.themeToggle.click();

    expect(await pizza.isDarkMode()).toBe(true);
    await expect(pizza.themeToggle).toHaveText('☀️');
});

test('TC:47 - toggling again switches back to light mode and shows the moon icon', async () => {
    await pizza.themeToggle.click(); // → dark
    await pizza.themeToggle.click(); // → light again

    expect(await pizza.isDarkMode()).toBe(false);
    await expect(pizza.themeToggle).toHaveText('🌙');
});

test('TC:48 - dark mode persists across a reload', async ({ page }) => {
    await pizza.themeToggle.click();
    expect(await pizza.isDarkMode()).toBe(true);

    await page.reload();
    await pizza.menuItems.first().waitFor();

    // localStorage kept the choice, so it is still dark after reload.
    expect(await pizza.isDarkMode()).toBe(true);
    await expect(pizza.themeToggle).toHaveText('☀️');
});
