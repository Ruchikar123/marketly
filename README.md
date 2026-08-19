# Marketly — full-stack storefront demo

A working Amazon-style e-commerce app: customer storefront + admin dashboard,
backed by a real Node.js/Express API, with account auth, live browser
geolocation for delivery address, and a test-mode payment flow.

## What's real vs. simulated

**Real:**
- Node/Express backend with REST API
- Password hashing (bcrypt) + signed session cookies (JWT)
- Persistent JSON-file database (orders, products, users all actually save)
- Live geolocation via the browser's Geolocation API + free reverse-geocoding
  (OpenStreetMap Nominatim) — this is your *actual* device location, not fake data
- Full admin CRUD (products, order status, user list) separate from the
  customer role
- Card validation (Luhn check, expiry check, CVV format) really runs

**Simulated (clearly labeled in the UI and in `payment.js`):**
- Payment processing. No real money moves and no real card network is
  contacted. This is standard practice for a demo — nobody can safely wire
  real payment credentials into a generated project. To take real payments,
  swap `payment.js` for the Stripe (or similar) Node SDK using your own
  **live** secret key, and follow that provider's PCI-compliance rules
  (never store raw card numbers on your own server — use their hosted
  fields/tokenization instead).

## Setup

```bash
npm install
npm start
```

Then open:
- Storefront: http://localhost:3000
- Admin dashboard: http://localhost:3000/admin.html

## Seeded accounts

| Role  | Email                  | Password  |
|-------|-------------------------|-----------|
| Admin | admin@marketly.test     | admin123  |

Customer accounts are created via the "Create account" form on the storefront.

## Test payment cards

| Card number          | Result   |
|-----------------------|----------|
| 4242 4242 4242 4242   | Approved |
| 4000 0000 0000 0002   | Declined |

Any future expiry date (MM/YY) and any 3–4 digit CVV will pass validation.

## Project structure

```
server.js           entry point, mounts all routes
db.js                tiny JSON-file "database" read/write helper
payment.js            test-mode payment simulator (swap for a real gateway later)
middleware/auth.js    JWT auth + admin-role gate
routes/auth.js        signup / login / logout / session
routes/products.js    public product listing + search/filter
routes/orders.js      checkout + order history (customer)
routes/admin.js        product CRUD, order status updates, user list (admin only)
data/db.json           the "database" file — resets to seed data if you delete it
public/index.html      customer storefront (vanilla JS, talks to the API)
public/admin.html      admin dashboard (vanilla JS, talks to the API)
```

## Notes

- Data persists in `data/db.json` between restarts. Delete it and copy the
  seed back in (or just re-clone) to reset to a fresh state.
- Sessions are stored in an httpOnly cookie, so the admin and customer
  sessions are independent — sign into `admin.html` and `index.html`
  separately (or in different browser profiles) to see both roles at once.
- This is a learning/demo project. Before deploying anywhere public, you'd
  want: HTTPS, a real database (Postgres/MySQL) instead of a JSON file,
  environment-based secrets instead of the hardcoded dev JWT secret, rate
  limiting on auth routes, and a real payment integration.
