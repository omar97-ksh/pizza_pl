/**
 * Page Object Model for the Awesome Pizza website.
 *
 * A Page Object wraps a page's markup behind readable methods and locator
 * getters, so specs describe *what* the user does ("addPizza", "placeOrder")
 * instead of *how* ("click the second .quantity-btn inside the card whose h3 …").
 * All selectors come from tests/fixtures/selectors.ts.
 */
import { Page, Locator } from '@playwright/test';
import { SELECTORS as S } from '../fixtures/selectors';

export class PizzaPage {
    readonly page: Page;

    // --- Frequently-used top-level locators (defined once, reused everywhere) ---
    readonly headerTitle: Locator;
    readonly themeToggle: Locator;
    readonly menuItems: Locator;
    readonly customerNameInput: Locator;
    readonly cartItems: Locator;
    readonly totalItems: Locator;
    readonly placeOrderButton: Locator;
    readonly orderIdInput: Locator;
    readonly lookupOrderButton: Locator;
    readonly orderDetails: Locator;
    readonly statusBadge: Locator;
    readonly notification: Locator;

    constructor(page: Page) {
        this.page = page;
        this.headerTitle = page.locator(S.headerTitle);
        this.themeToggle = page.locator(S.themeToggle);
        this.menuItems = page.locator(S.menuItem);
        this.customerNameInput = page.locator(S.customerNameInput);
        this.cartItems = page.locator(S.cartItems);
        this.totalItems = page.locator(S.totalItems);
        this.placeOrderButton = page.locator(S.placeOrderButton);
        this.orderIdInput = page.locator(S.orderIdInput);
        this.lookupOrderButton = page.locator(S.lookupOrderButton);
        this.orderDetails = page.locator(S.orderDetails);
        this.statusBadge = this.orderDetails.locator(S.statusBadge);
        this.notification = page.locator(S.notification);
    }

    // --- Navigation ---

    /** Open the site and wait for the menu (loaded async from the API) to render. */
    async goto(): Promise<void> {
        await this.page.goto('/');
        await this.menuItems.first().waitFor();
    }

    // --- Menu ---

    /** The menu card whose title matches `name` exactly. */
    menuCard(name: string): Locator {
        return this.menuItems.filter({
            has: this.page.locator(S.menuItemName, { hasText: name }),
        });
    }

    /** Click "+" on a pizza card to raise its quantity by one. */
    async increaseQuantity(name: string): Promise<void> {
        await this.menuCard(name).locator(S.quantityButton).nth(1).click();
    }

    /** Click "−" on a pizza card to lower its quantity by one. */
    async decreaseQuantity(name: string): Promise<void> {
        await this.menuCard(name).locator(S.quantityButton).nth(0).click();
    }

    /** The quantity number currently shown on a pizza card. */
    menuQuantity(name: string): Locator {
        return this.menuCard(name).locator(S.quantityDisplay);
    }

    // --- Cart ---

    /** The cart row for a given pizza name (empty locator if not in cart). */
    cartRow(name: string): Locator {
        return this.page.locator(S.cartItem).filter({
            has: this.page.locator(S.cartItemName, { hasText: name }),
        });
    }

    /** Click "Remove" on a cart row. */
    async removeFromCart(name: string): Promise<void> {
        await this.cartRow(name).locator(S.removeItemButton).click();
    }

    /** The "Your cart is empty" message. */
    get emptyCartMessage(): Locator {
        return this.cartItems.locator(S.emptyCart);
    }

    // --- Order form ---

    /** Type the customer name. */
    async fillName(name: string): Promise<void> {
        await this.customerNameInput.fill(name);
    }

    /** Fill the name, add pizzas, and click Place Order. */
    async placeOrder(name: string, pizzas: string[]): Promise<void> {
        await this.fillName(name);
        for (const pizza of pizzas) {
            await this.increaseQuantity(pizza);
        }
        await this.placeOrderButton.click();
    }

    // --- Order lookup ---

    /** Type an order id and click "Look Up Order". */
    async lookupOrder(orderId: string): Promise<void> {
        await this.orderIdInput.fill(orderId);
        await this.lookupOrderButton.click();
    }

    /** Type an order id and submit with the Enter key. */
    async lookupOrderWithEnter(orderId: string): Promise<void> {
        await this.orderIdInput.fill(orderId);
        await this.orderIdInput.press('Enter');
    }

    // --- Order details ---

    /**
     * The order-detail values are three `.order-info-value` blocks in fixed
     * order: [0] Order ID, [1] Customer, [2] Status badge.
     */
    get detailOrderId(): Locator {
        return this.orderDetails.locator(S.orderInfoValue).nth(0);
    }

    get detailCustomer(): Locator {
        return this.orderDetails.locator(S.orderInfoValue).nth(1);
    }

    /** The pizza rows listed inside the order details. */
    get detailContents(): Locator {
        return this.orderDetails.locator(S.contentItem);
    }

    /** A status-transition button in the order details, found by its label. */
    actionButton(label: RegExp | string): Locator {
        return this.orderDetails.getByRole('button', { name: label });
    }

    /** All status-transition buttons currently shown in the order details. */
    get actionButtons(): Locator {
        return this.orderDetails.getByRole('button');
    }

    // --- Theme ---

    /** Whether the site is currently in dark mode. */
    async isDarkMode(): Promise<boolean> {
        const theme = await this.page.locator('html').getAttribute('data-theme');
        return theme === 'dark';
    }
}
