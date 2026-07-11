import { test, expect } from '@playwright/test';
import { createOrder, getOrder } from '../fixtures/helpers';

/**
 * POST /api/orders — order creation + validation matrix.
 *
 * TC:06 — Valid order is created with a new id and status "RECEIVED".
 * TC:07 — Missing customer name is rejected.
 * TC:08 — Empty / blank customer name is rejected.
 * TC:09 — Missing contents is rejected.
 * TC:10 — Empty contents array is rejected.
 * TC:11 — Item with no name is rejected.
 * TC:12 — Item with zero / negative quantity is rejected.
 * TC:13 — A created order can be found by its id.
 */

test('TC:06 - valid order is created with a new id and RECEIVED status', async ({ request }) => {
    const { response, json } = await createOrder(request, {
        sender: 'Alice',
        contents: [{ name: 'Margherita Pizza', quantity: 1 }],
    });

    expect(response.status()).toBe(201);
    expect(json.success).toBe(true);
    expect(json.data.id).toBeTruthy();
    expect(json.data.status).toBe('RECEIVED');
    expect(json.data.sender).toBe('Alice');
});

test('TC:07 - order without a customer name is rejected', async ({ request }) => {
    const { response, json } = await createOrder(request, {
        // sender omitted intentionally
        contents: [{ name: 'Margherita Pizza', quantity: 1 }],
    } as never);

    expect(response.status()).toBe(400);
    expect(json.success).toBe(false);
});

test('TC:08 - order with a blank customer name is rejected', async ({ request }) => {
    const { response, json } = await createOrder(request, {
        sender: '   ',
        contents: [{ name: 'Margherita Pizza', quantity: 1 }],
    });

    expect(response.status()).toBe(400);
    expect(json.success).toBe(false);
});

test('TC:09 - order with no contents field is rejected', async ({ request }) => {
    const { response, json } = await createOrder(request, {
        sender: 'Alice',
        // contents omitted intentionally
    } as never);

    expect(response.status()).toBe(400);
    expect(json.success).toBe(false);
});

test('TC:10 - order with an empty contents array is rejected', async ({ request }) => {
    const { response, json } = await createOrder(request, {
        sender: 'Alice',
        contents: [],
    });

    expect(response.status()).toBe(400);
    expect(json.success).toBe(false);
});

test('TC:11 - order with an item missing a name is rejected', async ({ request }) => {
    const { response, json } = await createOrder(request, {
        sender: 'Alice',
        contents: [{ quantity: 1 }],
    } as never);

    expect(response.status()).toBe(400);
    expect(json.success).toBe(false);
});

test('TC:12 - order with a zero or negative quantity is rejected', async ({ request }) => {
    const { response, json } = await createOrder(request, {
        sender: 'Alice',
        contents: [{ name: 'Margherita Pizza', quantity: 0 }],
    });

    expect(response.status()).toBe(400);
    expect(json.success).toBe(false);
});

test('TC:13 - a created order can be looked up by its id', async ({ request }) => {
    // Create, then fetch it back.
    const created = await createOrder(request, {
        sender: 'Bob',
        contents: [{ name: 'Pepperoni Pizza', quantity: 2 }],
    });
    const newId = created.json.data.id;

    const { response, json } = await getOrder(request, newId);

    expect(response.status()).toBe(200);
    expect(json.success).toBe(true);
    expect(json.data.id).toBe(newId);
    expect(json.data.sender).toBe('Bob');
});
