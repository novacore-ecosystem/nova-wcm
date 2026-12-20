# 2026-12-004 Real assigned tab and typing indicator
- Status: dropped
- Created: 2026-12-19
- Done: -
- Commit: -

## Goal
Replace the browser-local owned list with the assignee filter and restore typing once the hub supports it.

## Where
useOwnedConversationsQuery, chat hub.

## Reuse check
-

## Notes
Needs the current user's id (no /me endpoint yet) and a typing signal in the chat hub.
- Dropped 2026-12-20: Moved to nova-cs (conversation queue).
