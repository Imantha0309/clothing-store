# Architecture

React SPA -> `/api/v1` (Laravel) -> MongoDB. Images and video on object storage + CDN.

## Collections
| Collection | Key fields | Indexes |
|---|---|---|
| products | name, slug, description, gender, category, drop, images[], fabric, care, status | slug unique; status+gender+category |
| variants | product_id, sku, size, color, price_minor, stock | sku unique; product_id |
| users | name, email, password, role, addresses[] | email unique |
| carts | user_id or guest_token, items[{variant_id, qty}], expires_at | TTL on expires_at |
| orders | number, user_id, items[] (copy of name, sku, price), totals, status, address | number unique; user_id |
| payments | order_id, provider, provider_ref, status | provider_ref unique |
| webhook_events | provider, event_id | unique pair |

## Key points
- MongoDB must run as a replica set (one node is fine locally). Transactions need it.
- Reserve stock with one conditional update: match `sku` and `stock >= qty`, then `$inc` by `-qty`. If nothing matched, it is sold out.
- Release reserved stock when payment fails or times out (queued job).
- Orders copy the price at purchase time.
- Sanctum needs a custom PersonalAccessToken model using the MongoDB `DocumentModel` trait. Check the official docs.
- Indexes are created in migrations.
- Order states: pending -> paid -> packed -> shipped -> delivered; or cancelled / refunded.

## API
- Public: GET /products (filter, sort, page), GET /products/{slug}, cart endpoints
- Auth: register, login, logout, password reset (rate limited)
- Customer: POST /checkout, GET /orders, wishlist
- Admin: products, variants, stock, orders, behind an admin policy
- Webhooks: POST /webhooks/{provider}

## Pages
Home, Women, Men, Drop, Product, Cart, Checkout, Account, Wishlist, Admin, Shipping, Returns, Privacy, Terms.
