# 2026-12-008 Site mode and Integrations page (mockup)
- Status: in-progress
- Created: 2026-12-20
- Done: -
- Commit: b8a7a6f (forms builder only)
- Needs confirmation: Where site mode is stored (tenant setting?) and the delivery API shape.

## Goal
Tenant site mode Hosted or Embedded; in Embedded hide Pages, Navigation, SEO and show Integrations: widget snippets (articles, products by category), allowed origins, preview.

## Where
src/features/integrations, navigation

## Reuse check
To check before coding.

## Notes
-

## Update 2026-12-20
Add Integrations > Forms: a form builder mockup (fields: key, label, type, required; "reply required" switch; versioned on each save; embed snippet). nova-cs only processes submissions and reads the definition. Storage and public intake: support module in the chat service. A tenant without WCM gets a fixed default form (product decision to confirm).
- Done so far: Integrations > Forms mockup (localStorage). Still open: site mode Hosted/Embedded, widget snippets for articles and products, allowed-origins link.
