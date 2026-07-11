# Test Plan — Awesome Pizza (http://localhost:3000/)

Test cases for the Awesome Pizza ordering website, written in plain language.

---

## API Test Cases

**TC:01** — Open the daily menu endpoint and confirm it returns a successful response with exactly 5 pizzas.

**TC:02** — Check that every pizza in the daily menu has a name, a description, and an image.

**TC:03** — Confirm the menu contains the expected pizzas: Margherita, Pepperoni, Quattro Stagioni, Vegetarian Delight, and BBQ Chicken.

**TC:04** — Look up an existing order (order-001) and confirm the correct details and status are returned.

**TC:05** — Look up an order ID that does not exist and confirm a "not found" error is returned.

**TC:06** — Create a new order with a valid customer name and at least one pizza, and confirm it is created with a new ID and status "RECEIVED".

**TC:07** — Try to create an order without a customer name and confirm it is rejected.

**TC:08** — Try to create an order with an empty or blank customer name and confirm it is rejected.

**TC:09** — Try to create an order with no pizzas at all and confirm it is rejected.

**TC:10** — Try to create an order with an empty pizza list and confirm it is rejected.

**TC:11** — Try to create an order where a pizza has no name and confirm it is rejected.

**TC:12** — Try to create an order where a pizza quantity is zero or negative and confirm it is rejected.

**TC:13** — Create a new order, then look it up by its ID and confirm it can be found.

**TC:14** — Update only the status of an order (from RECEIVED to DELIVERING) and confirm the change is saved.

**TC:15** — Update only the customer name of an order and confirm the other details stay the same.

**TC:16** — Update only the pizzas in an order and confirm the change is saved.

**TC:17** — Update an order's name, status, and pizzas all at once and confirm everything is saved.

**TC:18** — Try to update an order with an invalid status value and confirm it is rejected.

**TC:19** — Try to update an order with an empty pizza list and confirm it is rejected.

**TC:20** — Try to update an order with an invalid pizza (bad name or quantity) and confirm it is rejected.

**TC:21** — Try to update an order that does not exist and confirm a "not found" error is returned.

**TC:22** — Try to update an order with a blank customer name and confirm it is rejected.

---

## Website (UI) Test Cases

**TC:23** — Open the website and confirm the header and all three sections (Menu, Your Order, Order Management) are shown.

**TC:24** — Confirm exactly 5 pizza cards appear, each with a name, description, and quantity controls.

**TC:25** — Confirm each pizza image loads, or a placeholder image is shown if the image is missing.

**TC:26** — Click the "+" button on a pizza and confirm the quantity goes up, the pizza is added to the cart, and the total items count updates.

**TC:27** — Click the "−" button to lower a pizza's quantity, and confirm reaching zero removes it and shows the empty cart message.

**TC:28** — Add several different pizzas and confirm they all appear in the cart with the correct total item count.

**TC:29** — Click "Remove" on a cart item and confirm it disappears from the cart and its menu quantity resets to zero.

**TC:30** — Confirm the "Place Order" button is disabled when the page first loads (no name, empty cart).

**TC:31** — Enter a name but leave the cart empty, and confirm the "Place Order" button stays disabled.

**TC:32** — Add pizzas but leave the name blank, and confirm the "Place Order" button stays disabled.

**TC:33** — Enter a name and add at least one pizza, and confirm the "Place Order" button becomes enabled.

**TC:34** — Place a valid order and confirm a success message with the order ID appears, the cart and name are cleared, and the new order details are shown automatically.

**TC:35** — After placing an order, confirm it shows status "RECEIVED" with "Mark as Delivering" and "Cancel Order" buttons.

**TC:36** — Simulate a server failure while placing an order and confirm an error message is shown.

**TC:37** — Look up a valid order ID and confirm the order ID, customer, status, and pizza list are displayed.

**TC:38** — Type an order ID and press the Enter key, and confirm the lookup runs.

**TC:39** — Click "Look Up Order" with an empty order ID field and confirm an error message asks for an order ID.

**TC:40** — Look up an order ID that does not exist and confirm an "order not found" error is shown and no details appear.

**TC:41** — Confirm the status badge shows the correct color/style for the order's status.

**TC:42** — On a "RECEIVED" order, click "Mark as Delivering" and confirm the status changes and the button set updates to "Mark as Delivered".

**TC:43** — On a "DELIVERING" order, click "Mark as Delivered" and confirm the status changes and no more action buttons remain.

**TC:44** — On a "RECEIVED" order, click "Cancel Order" and confirm the status changes to "CANCELED" and no action buttons remain.

**TC:45** — Confirm that a "DELIVERED" or "CANCELED" order shows no action buttons.

**TC:46** — Click the theme toggle and confirm the site switches to dark mode and the icon changes to the sun.

**TC:47** — Click the theme toggle again and confirm the site switches back to light mode and the icon changes to the moon.

**TC:48** — Switch to dark mode, reload the page, and confirm dark mode is still applied.

---

## Cross-Browser & General Test Cases

**TC:49** — Run the website tests on Chrome, Firefox, and Safari (WebKit) and confirm they all pass.

**TC:50** — Confirm success/error notifications disappear automatically after a few seconds.

**TC:51** — (Optional) Open the site on a mobile-sized screen and confirm the layout still works.

**TC:52** — (Optional / Security) Enter script-like text in the name field and confirm it is handled safely (documents a possible XSS risk).

---

## Suggested File Structure (for implementation)

```
tests/
├── api/                              # Direct API tests (Playwright request fixture)
│   ├── daily-menu.spec.ts            # TC:01, TC:02, TC:03
│   ├── orders-get.spec.ts            # TC:04, TC:05
│   ├── orders-create.spec.ts         # TC:06–TC:13
│   └── orders-update.spec.ts         # TC:14–TC:22
│
├── ui/                               # Browser / end-to-end tests
│   ├── menu.spec.ts                  # TC:23, TC:24, TC:25
│   ├── cart.spec.ts                  # TC:26–TC:29
│   ├── place-order-button.spec.ts    # TC:30–TC:33
│   ├── place-order-flow.spec.ts      # TC:34, TC:35, TC:36
│   ├── order-lookup.spec.ts          # TC:37–TC:41
│   ├── status-transitions.spec.ts    # TC:42–TC:45
│   └── theme.spec.ts                 # TC:46, TC:47, TC:48
│
├── general/                          # Cross-cutting / optional
│   └── misc.spec.ts                  # TC:50, TC:52  (TC:49 & TC:51 handled via config)
│
└── fixtures/                         # Shared helpers
    ├── helpers.ts                    # e.g. createOrder(), lookupOrder() helpers
    └── selectors.ts                  # centralized element selectors / test data
```

**Notes:**
- **`api/` vs `ui/` split** — API tests hit endpoints directly (fast); UI tests drive the browser. Kept separate so they can run independently.
- **TC:49 (cross-browser)** is not a file — it is handled by the existing `playwright.config.ts` projects (Chromium / Firefox / WebKit), so the whole `ui/` folder runs on all three.
- **TC:51 (mobile)** would be a viewport project in the config rather than a separate spec.
- **`fixtures/`** avoids repeating order-creation and selector code across specs.
- One file per functional area keeps each spec small and matches the TC groupings above.
