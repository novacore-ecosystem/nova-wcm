# nova-wcm
Web Content Management for business websites, landing pages, product catalogs, content, media, and SEO

## What it is for
Owners and marketing staff of small business, corporate and product-showcase websites use it to run their site content without a developer: write articles, show products, upload photos, edit a few pages and the menu, and keep SEO in good shape. It is written for non-technical users, in plain language.

## Scope
**Owns:** articles, content categories and tags; a basic product catalog and product categories (for display, no orders or stock); media library; pages, navigation, SEO; general and social settings; simple AI helpers for writing; the configuration of embeddable content and product widgets.
**Does not own:** orders and stock (`nova-oms`), customer support chat (`nova-cs`), team members, roles and billing (`nova-account`), AI context management (`nova-ai-studio`), platform tenants (`nova-console`).
**Transition:** the support chat workspace and access control still live here and are moving to `nova-cs` and `nova-account`.

## Place in NovaCore
Product app of the suite. Talks to the content, product, storage and account services through the API gateway. Used by the staff of a customer tenant; its content is delivered to visitors by `nova-landing` or by widgets embedded in a customer site.
Status: In progress, several modules still use mock data (see `docs/plan.md`).

## Stack
Next.js App Router, React Query, Editor.js, `@novacore/frontend-foundation` and `@novacore/frontend-next-shadcn`.

## Layout
- `src/app`: routes; `src/app/api/[...path]` proxies `/api/*` to the gateway and sends the session token as a bearer header, `src/app/api/session/token` hands it to the chat socket
- `src/features/<name>`: screens and hooks; `src/services/<name>`: gateway clients
- `src/features/support-chat`: agent workspace (queue, accept, transfer, messages); realtime comes from the chat hub

## Run
```bash
yarn install
cp .env.example .env     # API_BASE_URL, hub URLs, app and tenant keys
yarn dev
```
Checks: `yarn typecheck`, `yarn lint`, `yarn build`.

## Tasks
Open and done work is tracked in `Tasks/README.md`.
