# nova-wcm

Web content management for business websites (Next.js): articles, categories, tags, pages, navigation, SEO, products, media, access control, AI settings and the support chat workspace for agents.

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
