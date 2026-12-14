# Lakshmi PU Components

A quotation-based industrial product catalog for Sri Laxmi Ganapathi Enterprises in Hyderabad. Buyers can search and compare parts, check applications and specifications, download a photographic catalog, and request prices by WhatsApp or email.

## Local development

Use Node 24 and Python 3. Run these commands inside `polynova-industries`.

```sh
npm ci
python -m pip install -r scripts/requirements.txt
npm run dev
```

Open the loopback address printed by Vite. The storefront opens at `/`, the company page at `/home/`, and the local owner editor at `/admin/`. The editor uses the access key shown in the development terminal.

## Catalog maintenance

The starting catalog is in `src/products.json`. The local owner editor saves drafts and published records in `.local/catalog.json`. Product cards, comparisons, applications, and the downloadable PDF use published data. Material and application fields come from each product's specifications. The large gallery uses the original photography in `public/`. After replacing bundled photos, regenerate the lightweight listing images with `python scripts/prepare_previews.py`.

Approved reviews are kept in `src/approvedReviews.json`. The review and enquiry forms open drafts for the buyer to send. A configured Formspree form also supports direct email submission.

## Test and build

```sh
npm test
npm run build
npm run preview
```

The build produces static pages and `dist/catalog.pdf`. The default preview origin is local and indexing is disabled. See [local review instructions](LOCAL-REVIEW.md) for the editing workflow, optional integrations, and publishing settings.

## Business contact

Sri Laxmi Ganapathi Enterprises · Hyderabad, Telangana, India

+91 63017 73432 · info@lakshmipupads.com

Private project for Lakshmi PU Components. All rights reserved.
