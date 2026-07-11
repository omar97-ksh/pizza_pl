/**
 * Reusable API helpers.
 *
 * These wrap the raw endpoints so specs don't repeat the URL / method / body
 * boilerplate. They use Playwright's `request` fixture, so they work from both
 * API specs and UI specs (e.g. to pre-create an order the UI will look up).
 */
import { APIRequestContext } from '@playwright/test';

// Shape of a single pizza line in an order.
export type OrderItem = { name: string; quantity: number };

// Body accepted by POST /api/orders.
export type CreateOrderBody = { sender: string; contents: OrderItem[] };

// Body accepted by PUT /api/orders/:id (every field is optional / partial).
export type UpdateOrderBody = Partial<{
    sender: string;
    status: string;
    contents: OrderItem[];
}>;

// POST /api/orders — create an order. Returns the parsed JSON envelope.
export const createOrder = async (request: APIRequestContext, body: CreateOrderBody) => {
    const response = await request.post('/api/orders', { data: body });
    return { response, json: await response.json() };
};

// GET /api/orders/:id — fetch one order by id.
export const getOrder = async (request: APIRequestContext, id: string) => {
    const response = await request.get(`/api/orders/${id}`);
    return { response, json: await response.json() };
};

// PUT /api/orders/:id — partial update.
export const updateOrder = async (
    request: APIRequestContext,
    id: string,
    body: UpdateOrderBody,
) => {
    const response = await request.put(`/api/orders/${id}`, { data: body });
    return { response, json: await response.json() };
};

// Convenience: create a valid order and return its new id (used by UI specs
// that need a real order to look up / transition without touching the seeds).
export const createOrderAndGetId = async (
    request: APIRequestContext,
    body: CreateOrderBody,
): Promise<string> => {
    const { json } = await createOrder(request, body);
    return json.data.id as string;
};
