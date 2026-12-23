# WAZ Invoice
A lightweight invoice and quotation maker for small businesses in Malawi. A portfolio project by **Wazingwa (WAZ)** — [couragewaz-MW](https://github.com/couragewaz-MW).

## Features
- Invoices and quotations with customer, business and payment details
- MWK prices, item quantities, fixed discounts and optional tax
- Live A4 preview and browser print / Save as PDF
- Saved drafts on the current browser and JSON backup / restore
- WhatsApp text summaries (attach a printed PDF separately)
- Optional PNG, JPG or WebP business logo on the document and PDF (up to 5 MB before resizing)
- Phone layout with large controls and Edit / Preview switching; desktop and A4 print layouts
- Responsive layout, keyboard-accessible controls, no dependencies

## Run locally
Open `dist/index.html` in a modern browser, or serve the directory:
```sh
python -m http.server 8080 --directory dist
```
Visit http://localhost:8080. Browser storage can differ between file and HTTP origins.

## Check calculations
With Node.js installed:
```sh
node tests/core.test.cjs
```

## Publish with GitHub Pages
In repository Settings → Pages, choose GitHub Actions as the source. The included workflow publishes only `dist/`. The first deployment may require a manual run from Actions after Pages is enabled. The expected address is https://couragewaz-mw.github.io/Simple-Invoice/ ; this address is not live until deployment succeeds.

## How it works
`dist/core.js` validates imported records and computes totals using integer tambala. Line totals are rounded to tambala, the fixed discount is capped at subtotal, and tax applies to the discounted subtotal. `dist/app.js` handles the editor, escaped HTML previews, print view, WhatsApp summary and local storage. `dist/style.css` includes responsive and A4 print layouts.

## Data and limitations
Documents stay in this browser's localStorage; there is no server, account, cross-device sync or payment processing. Save drafts explicitly and download backups. Logos are resized in your browser and stored inside their documents, including JSON backups; older drafts without logos still work. Large collections of logo drafts can fill browser storage, so keep downloaded backups. Clearing browser data removes drafts. Data is sent to WhatsApp only when you select its sharing action. Tax rates are supplied by the user; no statutory tax compliance is claimed. PDF export uses the browser print dialog. The app is a document generator, not a sales ledger or accounting system.

## Portfolio and attribution
Built by Wazingwa with AI-assisted development using ChatGPT/Codex. Review and understand the code before discussing implementation in an interview. Useful topics to demonstrate: responsive UI, DOM events, local persistence, input validation, safe HTML rendering, integer money calculations, backup validation, and static deployment.

## License
MIT — see LICENSE.


## Business profile and payments
Save a business profile in Your business to reuse the name, contact, location, logo and payment instructions on new documents. Apply saved profile updates only the current document. Existing saved invoices keep their original details.

For invoices, enter the cumulative amount received, optional last payment date and payment method, then save the draft. Status and balance are calculated automatically; payments above the invoice total are rejected. Saved invoice totals exclude quotations and unsaved edits. This is manual tracking, with no payment processing or bank connection.

Version 2 JSON backups include the business profile and payment fields. Version 1 backups and older drafts remain readable; restoring a version 1 backup keeps the current business profile. Profiles and invoices stay on the current device/browser.
