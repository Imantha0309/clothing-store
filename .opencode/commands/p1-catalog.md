---
description: Phase 1 - products, variants, catalog API
---
Read docs/ARCHITECTURE.md.

Task: catalog backend.
- Product and Variant models, index migrations, factories, seeder with 24 sample products
- GET /api/v1/products with filters (gender, category, drop, size, color, price), sort, pagination
- GET /api/v1/products/{slug} with variants
- API Resources; only published products are public

Done when: Pest tests cover filters, hidden drafts, 404, and operator injection such as `?gender[$ne]=x`.
Start with a short plan. $ARGUMENTS
