import { test, expect } from '@playwright/test';
import { createOrderAndGetId, updateOrder } from '../fixtures/helpers';

/**
 * PUT /api/orders/:id — partial updates + validation.
 *
 * Each test creates its OWN fresh order first (orders live in shared in-memory
 * state, so mutating the seeds would make tests interfere when run in parallel).
 *
 * TC:14 — Update only the status (RECEIVED → DELIVERING) is saved.
 * TC:15 — Update only the name; other details stay the same.
 * TC:16 — Update only the pizzas is saved.
 * TC:17 — Update name, status, and pizzas all at once is saved.
 * TC:18 — Invalid status value is rejected.
 * TC:19 — Empty pizza list is rejected.
 * TC:20 — Invalid pizza (bad name / quantity) is rejected.
 * TC:21 — Updating a non-existent order returns "not found".
 * TC:22 — Blank customer name is rejected.
 */

// Create a fresh order and return its id (used by most tests below).
const freshOrder = (request: Parameters<typeof createOrderAndGetId>[0]) =>
    createOrderAndGetId(request, {
        sender: 'Original Name',
        contents: [{ name: 'Margherita Pizza', quantity: 1 }],
    });

test('TC:14 - update only the status is saved', async ({ request }) => {
    const id = await freshOrder(request);

    const { response, json } = await updateOrder(request, id, { status: 'DELIVERING' });

    expect(response.status()).toBe(200);
    expect(json.success).toBe(true);
    expect(json.data.status).toBe('DELIVERING');
});

test('TC:15 - update only the name leaves other details unchanged', async ({ request }) => {
    const id = await freshOrder(request);

    const { json } = await updateOrder(request, id, { sender: 'Renamed Customer' });

    expect(json.success).toBe(true);
    expect(json.data.sender).toBe('Renamed Customer');
    // Untouched fields keep their original values.
    expect(json.data.status).toBe('RECEIVED');
    expect(json.data.contents).toEqual([{ name: 'Margherita Pizza', quantity: 1 }]);
});

test('TC:16 - update only the pizzas is saved', async ({ request }) => {
    const id = await freshOrder(request);
    const newContents = [{ name: 'BBQ Chicken Pizza', quantity: 3 }];

    const { json } = await updateOrder(request, id, { contents: newContents });

    expect(json.success).toBe(true);
    expect(json.data.contents).toEqual(newContents);
    expect(json.data.sender).toBe('Original Name'); // unchanged
});

test('TC:17 - update name, status, and pizzas together is saved', async ({ request }) => {
    const id = await freshOrder(request);
    const newContents = [{ name: 'Vegetarian Delight', quantity: 2 }];

    const { json } = await updateOrder(request, id, {
        sender: 'Full Update',
        status: 'DELIVERING',
        contents: newContents,
    });

    expect(json.success).toBe(true);
    expect(json.data.sender).toBe('Full Update');
    expect(json.data.status).toBe('DELIVERING');
    expect(json.data.contents).toEqual(newContents);
});

test('TC:18 - invalid status value is rejected', async ({ request }) => {
    const id = await freshOrder(request);

    const { response, json } = await updateOrder(request, id, { status: 'FLYING' });

    expect(response.status()).toBe(400);
    expect(json.success).toBe(false);
});

test('TC:19 - empty pizza list is rejected', async ({ request }) => {
    const id = await freshOrder(request);

    const { response, json } = await updateOrder(request, id, { contents: [] });

    expect(response.status()).toBe(400);
    expect(json.success).toBe(false);
});

test('TC:20 - invalid pizza (bad quantity) is rejected', async ({ request }) => {
    const id = await freshOrder(request);

    const { response, json } = await updateOrder(request, id, {
        contents: [{ name: 'Margherita Pizza', quantity: -1 }],
    });

    expect(response.status()).toBe(400);
    expect(json.success).toBe(false);
});

test('TC:21 - updating a non-existent order returns not found', async ({ request }) => {
    const { response, json } = await updateOrder(request, 'order-nope', { status: 'DELIVERING' });

    expect(response.status()).toBe(404);
    expect(json.success).toBe(false);
    expect(json.message).toContain('not found');
});

test('TC:22 - blank customer name is rejected', async ({ request }) => {
    const id = await freshOrder(request);

    const { response, json } = await updateOrder(request, id, { sender: '   ' });

    expect(response.status()).toBe(400);
    expect(json.success).toBe(false);
});
