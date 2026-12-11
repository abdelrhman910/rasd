# Rasd Firestore Security Specification (Phase 0)

## 1. Data Invariants
1. **Owner-Only Profile & PII Isolation**: A `users/{userId}` document can only be created, read, or updated by `request.auth.uid == userId` (or a verified admin). Private PII (`email`, `phone`) resides strictly under `users/{userId}/private/info` and cannot be listed or read by any other user.
2. **No Self-Assigned Admin Privileges**: A user creating `users/{userId}` MUST set `role == "user"` and CANNOT alter `role` on update. Client writes to `admins/{adminId}` are unconditionally forbidden (`allow write: if false`).
3. **Master Gate on Subcollections**: Writes and reads under `users/{userId}/private/{docId}`, `users/{userId}/saved_projects/{projectId}`, and `users/{userId}/chat_messages/{messageId}` require the parent `/users/{userId}` document to exist with `uid == userId` and `request.auth.uid == userId`.
4. **Immutable Ownership & Timestamps**: `createdAt`, `ownerId`, and `uid` are server-validated against `request.time` and `request.auth.uid` on creation and locked immutable on update.
5. **Terminal State Locking on Audit Requests**: An `audit_requests/{requestId}` document starts strictly with `status == "submitted"`. Non-admin owners can only edit `targetLocation` and `projectScope` while status is `"submitted"` and cannot edit once `"reviewing"` or `"completed"`. Once `"completed"`, updates are locked unless performed by a verified admin.
6. **Strict Schema & Size Guards**: Every document enforces `hasAll` + `hasOnly` keys, exact type checks, enum validation, `^[a-zA-Z0-9_\-]+$` ID regex, and explicit `.size()` bounds on every string.
7. **Scoped List Queries**: Every `allow list` rule enforces `resource.data.ownerId == request.auth.uid` (or `resource.data.userId == userId` under owner path) rather than trusting client-side filters.

## 2. The "Dirty Dozen" Attack Payloads (All Expected: `PERMISSION_DENIED`)
1. **Unauthenticated Read/Write**: Reading `/audit_requests/req_1` without `request.auth`.
2. **Privilege Escalation on Signup**: Creating `/users/alice` with `{ role: "admin", ... }`.
3. **Shadow Field Injection (Ghost Field)**: Updating `/users/alice` adding `{ isVerified: true }` or any unlisted key.
4. **Cross-Tenant PII Read**: Authenticated user `bob` calling `get(/users/alice/private/info)`.
5. **Blanket Collection Scraping**: Authenticated user `bob` calling `list(/audit_requests)` without `where('ownerId', '==', 'bob')`.
6. **Owner Spoofing on Create**: User `bob` creating `/audit_requests/req_2` with `{ ownerId: "alice", ... }`.
7. **Timestamp Forgery**: Creating `/forecast_bookmarks/bm_1` with a past client timestamp (`createdAt != request.time`).
8. **Status Shortcutting**: User `alice` creating `/audit_requests/req_3` with `{ status: "completed" }`.
9. **Terminal State Tampering**: Non-admin user `alice` updating `/audit_requests/req_1` after `status == "completed"`.
10. **ID Poisoning / DoS String**: Writing `/forecast_bookmarks/` with a 2KB document ID or a 5,000-character `note`.
11. **Unverified Admin Email Spoof**: Request with `token.email == "a01154895220@gmail.com"` and `token.email_verified == false`.
12. **Orphaned Subcollection Write**: Creating `/users/ghost/saved_projects/nac` when parent `/users/ghost` does not exist.
