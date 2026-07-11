import { test, expect } from '@playwright/test';
import { getOrder } from '../fixtures/helpers';
import { SEEDED_ORDERS } from '../fixtures/selectors';

/**
 * GET order-by-id API tests.
 *
 * TC:04 — Looking up a seeded order returns its correct details and status.
 * TC:05 — Looking up a non-existent id returns a "not found" error.
 */

test('TC:04 - looking up an existing order returns its details', async ({ request }) => {
    const { response, json } = await getOrder(request, SEEDED_ORDERS.received);

    expect(response.status()).toBe(200);
    expect(json.success).toBe(true);
    expect(json.data.id).toBe(SEEDED_ORDERS.received);
    expect(json.data.sender).toBe('John Doe');
    expect(json.data.status).toBe('RECEIVED');
    expect(json.data.contents.length).toBeGreaterThan(0);
});

test('TC:05 - looking up a non-existent order returns not found', async ({ request }) => {
    const { response, json } = await getOrder(request, 'order-does-not-exist');

    expect(response.status()).toBe(404);
    expect(json.success).toBe(false);
    expect(json.message).toContain('not found');
});
