# 2026-12-001 Send images in chat through the storage service
- Status: dropped
- Created: 2026-12-19
- Done: -
- Commit: -

## Goal
Agents send images in a conversation; files go to the storage service and the message carries the attachment.

## Where
features/support-chat, services/support-chat.

## Reuse check
Check frontend-foundation for upload helpers first.

## Notes
Message attachments are already mapped in the service layer, not rendered.
- Dropped 2026-12-20: Moved to nova-cs (conversation queue).
