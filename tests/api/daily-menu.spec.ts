import { test, expect } from '@playwright/test';
import { EXPECTED_PIZZAS } from '../fixtures/selectors';

/**
 * Daily menu API tests (hit the endpoint directly — no browser).
 *
 * TC:01 — GET /api/daily-menu returns success with exactly 5 pizzas.
 * TC:02 — Every pizza has a name, a description, and an image.
 * TC:03 — The menu contains the expected pizza names.
 */

test('TC:01 - daily menu returns success with exactly 5 pizzas', async ({ request }) => {
    const response = await request.get('/api/daily-menu');

    expect(response.status()).toBe(200);

    const body = await response.json();
    expect(body.success).toBe(true);
    expect(body.data).toHaveLength(5);
});

test('TC:02 - every pizza has a name, description, and image', async ({ request }) => {
    const body = await (await request.get('/api/daily-menu')).json();

    for (const pizza of body.data) {
        expect(pizza.name).toBeTruthy();
        expect(pizza.description).toBeTruthy();
        expect(pizza.imageUrl).toBeTruthy();
    }
});

test('TC:03 - menu contains the expected pizzas', async ({ request }) => {
    const body = await (await request.get('/api/daily-menu')).json();

    const names = body.data.map((pizza: { name: string }) => pizza.name);
    expect(names).toEqual(EXPECTED_PIZZAS);
});
