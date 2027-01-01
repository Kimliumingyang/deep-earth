# DEEP EARTH — independent storefront source

This branch contains the latest storefront and server source from the reviewed NZ website, including original design files, images, product pages, Shopping Bag, Your Look, Complete the Look, and checkout integrations. The existing main branch and its legacy GitHub Pages website are intentionally unchanged.

## Build
Run `bash scripts/build.sh`. The build emits static assets in `dist/client` and a Cloudflare Worker ES module in `dist/server`, including a generated Wrangler configuration. The application expects to be hosted at the root of an HTTPS domain with its Worker API routes on the same origin. GitHub Pages alone cannot execute this server.

## Production hosting checklist
- Deploy the Worker and static assets on a server-capable hosting platform (e.g. Cloudflare Workers). Configure the assets binding ASSETS and D1 database binding DB, and apply the SQL migrations in drizzle/ in order. Configure the database ID in the host's deployment settings.
- Set payment credentials using the host's secret manager, based on .env.example. The sample uses sandbox/test modes, and live payment switches are disabled. Never commit actual credentials, customer data or database exports. The existing runtime database and secrets are not copied.
- Review product availability and the server-side catalogue. Only the products currently in the server catalogue can be paid for. The site has some links to older public GitHub-hosted pages; review these before final domain migration.
- Configure a custom domain and validate HTTPS, payment return URLs, shipping destinations, and order/payment confirmation with test transactions. Enable live payments only after merchant approval and successful testing.
- Unified merchant order management, transactional email and signed payment webhooks are planned, not implemented in this snapshot. Do not rely on browser redirects for reliable fulfilment notifications.

The hosting account's private project metadata is omitted. No customer records or production credentials are included.
