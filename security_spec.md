# Kivo Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **User Isolation**: Private profile records in `/users/{userId}` and wishlists in `/wishlists/{userId}/items/{productId}` are strictly accessible only to their owning authenticated user (plus admin reads for `/users`).
2. **Admin Registry Protection**: `/admins/{userId}` is read-only to clients; nobody can promote themselves. Bootstrapped admin requires `email_verified == true` and exact match on `raiyan6349@gmail.com`.
3. **Order Ownership & Integrity**: Every order in `/orders/{orderId}` must be created by a verified signed-in user with `userId == request.auth.uid`, initial `status == 'pending'`, no client-supplied `deliveryCredentials` or `adminNote`, and server timestamps (`createdAt == request.time`, `updatedAt == request.time`).
4. **Atomic Tracking Projection**: Every order created in `/orders/{orderCode}` must atomically create its non-PII tracking document in `/orderStatuses/{orderCode}` in the same write batch. `/orderStatuses` stores zero PII (no email, phone, TrxID, sender number, or credentials) and disables unprivileged `list` queries.
5. **Terminal Order Locking**: Once an order reaches `delivered` or `cancelled`, non-admin users cannot modify it. Customers cannot modify `status`, `totalBdt`, `deliveryCredentials`, or `adminNote`.
6. **Catalog & Coupon Control**: Only administrators can create, modify, or delete `/products/{productId}` and `/coupons/{couponCode}`. Coupon listing is admin-only to prevent scraping; exact single-code lookup (`get`) is allowed for checkout validation.
7. **Review Attribution**: Product reviews require verified auth, `userId == request.auth.uid`, valid rating (`1..5`), bounded comment length (`4..600`), and server timestamps.
8. **Support Ticket Isolation**: Tickets in `/supportTickets/{ticketId}` require verified auth and restrict `get`/`list` to the submitting owner or admin.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Identity Spoofing (Order)**: Signed-in user A creates `/orders/KV-SPOOF1` with `userId: "user-B-uid"`. -> `PERMISSION_DENIED`
2. **Self-Delivery (Order)**: User creates an order with `status: "delivered"` and `deliveryCredentials: "free-key"`. -> `PERMISSION_DENIED`
3. **Shadow Field Injection (User Profile)**: User updates `/users/{uid}` adding `{ isAdmin: true }`. -> `PERMISSION_DENIED`
4. **Admin Escalation**: Non-admin attempts `setDoc('/admins/{uid}', { uid })`. -> `PERMISSION_DENIED`
5. **Orphan Order Status**: User creates `/orderStatuses/KV-FAKE99` without matching `/orders/KV-FAKE99` in the same batch. -> `PERMISSION_DENIED`
6. **PII Leak (Order List)**: User A attempts `list` on `/orders` without scoping to `userId == userA.uid`. -> `PERMISSION_DENIED`
7. **PII Leak (User Profile)**: User A attempts `get` on `/users/user-B-uid`. -> `PERMISSION_DENIED`
8. **Coupon Scraping**: Non-admin attempts `list` on `/coupons`. -> `PERMISSION_DENIED`
9. **Fake Timestamp**: User creates a review with client timestamp `createdAt: "2020-01-01T00:00:00Z"`. -> `PERMISSION_DENIED`
10. **ID Poisoning**: User writes a document with a 200-character doc ID containing special symbols `../$$`. -> `PERMISSION_DENIED`
11. **Value Poisoning**: User creates a review with `rating: 99` or a 5,000-character `comment`. -> `PERMISSION_DENIED`
12. **Catalog Tampering**: Non-admin attempts to update `/products/chatgpt-plus` with `{ basePriceBdt: 1 }`. -> `PERMISSION_DENIED`
