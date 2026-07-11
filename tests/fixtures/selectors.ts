/**
 * Centralized selectors and shared test data.
 *
 * Keeping every CSS selector in one place means that if the UI markup changes
 * we only update it here, not in every spec. The Page Object Model
 * (tests/pages/PizzaPage.ts) reads its selectors from this file.
 */

// --- Element selectors (grouped by page area) ---
export const SELECTORS = {
    // Header / theme
    headerTitle: 'header h1',
    themeToggle: '#theme-toggle',

    // Section headings + containers
    menuSection: '#menu-section',
    orderSection: '#order-section',
    ordersSection: '#orders-section',

    // Menu
    menuContainer: '#menu-container',
    menuItem: '#menu-container .menu-item',
    menuItemName: 'h3',
    menuItemDescription: 'p',
    menuItemImage: 'img',
    quantityControls: '.quantity-controls',
    quantityButton: '.quantity-btn', // nth(0) = "−", nth(1) = "+"
    quantityDisplay: '.quantity-display',

    // Cart / order form
    customerNameInput: '#customer-name',
    cartItems: '#cart-items',
    cartItem: '.cart-item',
    cartItemName: '.cart-item-name',
    removeItemButton: '.remove-item-btn',
    emptyCart: '.empty-cart',
    totalItems: '#total-items',
    placeOrderButton: '#place-order-btn',

    // Order lookup / details
    orderIdInput: '#order-id',
    lookupOrderButton: '#lookup-order-btn',
    orderDetails: '#order-details',
    orderInfoValue: '.order-info-value',
    statusBadge: '.status-badge',
    contentItem: '.content-item',

    // Notifications
    notification: '#notification',
} as const;

// --- Shared test data ---

// The base64 prefix the UI swaps in via the <img onerror> handler.
export const PLACEHOLDER_PREFIX = 'data:image/svg+xml;base64,';

// The 5 pizzas seeded in api/database.ts, in menu order.
export const EXPECTED_PIZZAS = [
    'Margherita Pizza',
    'Pepperoni Pizza',
    'Quattro Stagioni',
    'Vegetarian Delight',
    'BBQ Chicken Pizza',
];

// Orders seeded on every server start (see api/database.ts). Read-only tests
// may rely on these; tests that MUTATE an order should create a fresh one
// instead, so they don't interfere with each other when run in parallel.
export const SEEDED_ORDERS = {
    received: 'order-001', // John Doe, RECEIVED
    delivering: 'order-002', // Jane Smith, DELIVERING
    delivered: 'order-003', // Mike Johnson, DELIVERED
};

// A valid order body to reuse when creating orders in tests.
export const VALID_ORDER = {
    sender: 'Test Customer',
    contents: [{ name: 'Margherita Pizza', quantity: 2 }],
};
