# 2026-12-007 Trim to the content domain
- Status: done (sidebar only)
- Created: 2026-12-20
- Done: 2026-12-20
- Commit: c8f7fa3

## Goal
After nova-cs and nova-account have the features: remove support-chat and access-control from the sidebar and routes, keep the guest widget only as a configured embed, update README and plan.

## Where
src/features/support-chat, src/features/access-control, navigation, docs/plan.md

## Reuse check
To check before coding.

## Notes
Do after cs and account mockups exist so nothing is lost. Sidebar entries first (hide), code removal after review.
- Scope done: sidebar groups hidden (NEXT_PUBLIC_WCM_LEGACY_NAV=true restores). Routes and code removal stay open for owner review.
