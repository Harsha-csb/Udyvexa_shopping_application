# API reference
Base URL: `http://localhost:8080/api`

## Authentication
- `POST /auth/register` — `fullName`, `email`, `password`, optional `phone`.
- `POST /auth/login` — `email`, `password`.
- `GET /auth/csrf` — initializes the CSRF cookie required for state-changing requests.
- `GET /auth/me` — current signed-in user and role, or `{ "authenticated": false }`.
- `POST /auth/logout` — invalidates the server session.

Authentication uses an HttpOnly server session cookie. The browser client sends
the CSRF token from the `XSRF-TOKEN` cookie in the `X-XSRF-TOKEN` header. New
registrations receive the `CUSTOMER` role. Product writes and `/admin/**`
endpoints require the `ADMIN` role; product reads remain public.

To grant administrator access, first register the account normally, then run
this SQL as a trusted database administrator:

```sql
UPDATE users SET role = 'ADMIN' WHERE email = 'admin@example.com';
```

Never expose role assignment through public registration or a public API.

## Product CRUD
For every category:
- `GET /products/{category}`
- `GET /products/{category}/{id}`
- `POST /products/{category}`
- `PUT /products/{category}/{id}`
- `DELETE /products/{category}/{id}`

Categories: `shoes`, `clothes`, `glasses`, `skincare`, `watches`, `accessories`,
`beauty_products`, `electronics`, `bags`, `sports_fitness`.

Product fields: `name` (required), `description`, `price` (required/non-negative),
`imageUrl`, `stock` (non-negative).

Product `POST`, `PUT`, and `DELETE` requests require an authenticated `ADMIN`
session and a valid CSRF header. Category reads remain public.

## Customer orders

All `/orders/**` endpoints require an authenticated `CUSTOMER` session and the
existing CSRF token for writes. Order item prices are read from the product
tables; client-supplied prices are ignored. Product inventory is locked and
decremented in the same transaction that records the order.

- `POST /orders` — place an order. Send a unique `Idempotency-Key` header
  (1-60 characters) and:

```json
{
  "items": [
    { "productId": 18, "category": "shoes", "quantity": 2 }
  ],
  "paymentMethod": "cod",
  "shippingAddress": "12 Market Road, Pune, Maharashtra, 411001, Phone: 9876543210"
}
```

  The response includes `id`, `orderNumber`, `totalAmount`, `shippingFee`,
  `orderStatus`, `paymentStatus`, timestamps, and item price snapshots. A new
  order starts with `PENDING` order and payment statuses. Delivery is ₹99 below
  a ₹999 item subtotal and free at or above ₹999.
- `GET /orders/my-orders?page=0&size=20` — the current customer's paginated
  order history; page size is limited to 100.
- `GET /orders/{id}` — read an order only when it belongs to the current
  customer.
- `PUT /orders/{id}/cancel` — cancel an eligible pending/confirmed order and
  restore stock. Paid orders cannot be cancelled without a verified refund.

The idempotency key may be retried with the same request; reusing it for a
different order returns `409 Conflict`. No payment gateway or payment
confirmation endpoint is implemented. Selecting UPI/card does not charge a
customer, and no order is marked `PAID` by this application.

## Admin orders and analytics

Every `/admin/**` endpoint below requires the `ADMIN` role. Paginated endpoints
return a stable JSON shape:

```json
{
  "content": [],
  "page": 0,
  "size": 20,
  "totalElements": 0,
  "totalPages": 0
}
```

- `GET /admin/dashboard` — live product/category/customer/low-stock counts.
- `GET /admin/categories` — existing categories with live product counts.
- `GET /admin/customers` — customer IDs, names, email, phone, and registration dates.
- `GET /admin/orders?page=0&size=20` — paginated order number, customer, date,
  product line snapshots, item count, total, payment status, and order status.
- `PUT /admin/orders/{id}/status` — update fulfillment status with
  `{"orderStatus":"CONFIRMED"}`. Allowed transitions are
  `PENDING → CONFIRMED/CANCELLED`,
  `CONFIRMED → PROCESSING/SHIPPED/CANCELLED`,
  `PROCESSING → SHIPPED/CANCELLED`, and `SHIPPED → DELIVERED`.
  Cancelling an unpaid eligible order restores inventory. This endpoint cannot
  mark payments paid or refunded.
- `GET /admin/analytics/overview` — total net revenue, gross sales, refunds,
  total orders/customers/products, average paid order value, pending/delivered/
  cancelled orders, and units sold. Gross sales include paid and refunded
  non-cancelled orders; refunds are reported separately; net revenue is gross
  sales minus refunds. Failed and cancelled orders are excluded from revenue.
- `GET /admin/analytics/revenue?period=7days` — daily UTC net revenue buckets
  for `7days`, `30days`, or `90days`; `12months` returns monthly buckets. Zero
  revenue dates/months are included. Each item is
  `{"date":"2026-01-01","revenue":0.00}`.
- `GET /admin/analytics/low-stock` — products across all ten product tables
  with stock at or below 5, including category, price, stock, and image.
- `GET /admin/analytics/recent-orders` — latest ten orders with customer name
  and email, date, total, statuses, and item quantity.
- `GET /admin/analytics/best-sellers?limit=5` — top 5 or 10 products by
  recorded quantity, excluding cancelled orders.
- `GET /admin/analytics/category-sales` — all ten configured categories with
  units sold, paid revenue, and percentage of paid category revenue.
- `GET /admin/analytics/orders-summary` — counts for pending, confirmed,
  processing, shipped, delivered, and cancelled orders.

Analytics are database-backed. Revenue uses actual `PAID`/`REFUNDED` order
records; because this project has no verified payment-provider integration yet,
new customer orders remain `PENDING` and revenue remains zero until a trusted
payment confirmation process is connected.

## Product and inventory APIs

Product catalog and inventory remain backed by the existing ten category
tables. Existing authenticated admin CRUD endpoints are unchanged:
`GET /products/{category}`, `GET /products/{category}/{id}`,
`POST /products/{category}`, `PUT /products/{category}/{id}`, and
`DELETE /products/{category}/{id}`. Low-stock analytics query these same tables;
no duplicate product schema is used.
