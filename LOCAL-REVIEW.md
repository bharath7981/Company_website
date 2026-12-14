# Local catalog review

Run commands from polynova-industries with Node 24 and the existing npm dependencies.
The catalog PDF uses Python 3 with ReportLab and Pillow. Install the PDF dependencies with `python -m pip install -r scripts/requirements.txt`. If necessary, set `PYTHON` to the full path to the Python executable. The local download at `/catalog.pdf` and the production build both use published catalog records and their primary photos.

- `npm run dev` starts a loopback-only preview. Use the exact http://127.0.0.1 address printed in the terminal. Open /admin/ on the same port and enter the run-specific key from that terminal. Restarting generates a new key. Keep this key private.
- The catalog opens at / and /products/. Product details remain at /products/<slug>/. Home, About and Contact are at /home/, /home/#about and /home/#contact.
- In the preview editor, use Add product or Edit. A photo and a URL slug are required. Save draft keeps the published copy unchanged. Publish locally updates the local data. Refresh an open catalog tab to see the changes. Delete removes the local product and any draft. Changes survive server restarts in .local/catalog.json. Keep a private backup before making changes. This file includes photos. Only the published records enter the static build.
- The preview editor is for one trusted developer machine. Do not expose the dev server, its key or .local to the network. The static build does not include the editor or an API for modifying products.
- `npm test` checks the catalog and enquiry logic. `npm run build` renders the static site in dist. `npm run preview` serves that snapshot without editing. Rebuild after local edits. Local robots.txt blocks indexing and canonical URLs default to the local preview origin.
- WhatsApp opens a message draft. Without VITE_FORMSPREE_ID, email uses the visitor's email app. Neither draft is sent automatically. Confirm the business number, inbox, product details, brand and company claims before connecting any services.

## Prepared integrations for later review

- `npm run export:cms` creates .local/import/products.ndjson and its images locally. It excludes drafts and does not contact Sanity.
- studio/ is a separate Sanity Studio project with a product schema. It needs its own dependencies and SANITY_STUDIO_PROJECT_ID. Its base path is /admin. Hosting Studio and restricting project write access to the company owner are separate steps. The local key is never a production credential.
- After a future approved migration, SANITY_PROJECT_ID in the build process selects published products from the production dataset. Leave it unset for local data. The catalog is public. Never put customer information or private notes there. A future publish webhook would rebuild the site. No webhook is configured.
- SITE_URL in the build process sets the final site origin. Set it only when ready to allow crawling. VITE_FORMSPREE_ID is a public form identifier, never an API secret. Formspree destination verification, delivery testing, domain, hosting, Google tools and publication remain pending.

## Ratings and reviews

The review form opens a WhatsApp draft for manual delivery. Only publish feedback with explicit permission. Add approved entries to src/approvedReviews.json with rating (integer 1–5), feedback, optional display name in name and optional productId (omit for a company review). Never include WhatsApp numbers. Rebuild to refresh static pages. No automatic publication or review database is connected.

## Storefront preview

Search results, industry and photo filters, sorting and grid/list view use URL parameters. The quote list uses the existing pu-wishlist browser storage so saved items carry over. The catalog uses local Inter and Manrope files from npm. Run npm run dev and open /tests/preview.html for phone-width layouts, /tests/preview.html#desktop for a scaled desktop catalog or /tests/preview.html#detail for the product page. These review frames are excluded from dist.
