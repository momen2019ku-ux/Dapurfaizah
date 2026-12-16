# Dapur Faizah Security Specification (Phase 0)

## 1. Data Invariants
1. Only verified authenticated admins (`isAdmin()` checking `request.auth.token.email_verified == true` and either bootstrapped owner email `momen2019ku@gmail.com` or existence of `/admins/$(request.auth.uid)`) can create, update, or delete any CMS content (`site_content`, `packages`, `menu_items`, `gallery_items`, `testimonials`, `faq_items`).
2. Public visitors can only read (`get`) documents or `list` documents where `resource.data.isPublished == true`.
3. No non-admin authenticated user can self-assign admin privileges in `/admins/{uid}`.
4. All document IDs must satisfy `isValidId(id)` (`^[a-zA-Z0-9_-]+$`, `<= 128` chars).
5. All string fields enforce strict `.size()` bounds; all lists (`items`, `trustItems`, `aboutPillars`) enforce bounded `.size()` limits; all timestamps (`updatedAt`, `addedAt`) must equal `request.time`.
6. Every `create` and `update` enforces strict key allowlists (`hasAll` + `hasOnly` on create, `affectedKeys().hasOnly(...)` + full `isValid...` validation on update) and `updatedBy == request.auth.uid`.

## 2. Dirty Dozen Adversarial Payloads (Must Return PERMISSION_DENIED)
1. Unauthenticated write to `/menu_items/nk-new` -> DENIED (`!isAdmin()`).
2. Signed-in non-admin user (`other@example.com`) creating `/packages/pkg-hack` -> DENIED (`!isAdmin()`).
3. Signed-in user with `email_verified: false` spoofing owner email -> DENIED (`email_verified == true` required).
4. Signed-in non-admin user writing `/admins/{theirUid}` to escalate privileges -> DENIED (`!isAdmin()`).
5. Admin creating menu item with extra ghost field `isHacked: true` -> DENIED (`keys().hasOnly(...)` rejects shadow fields).
6. Admin creating menu item with `updatedBy: "someone-else"` -> DENIED (`updatedBy == request.auth.uid` enforced).
7. Admin creating menu item with forged past timestamp `updatedAt` -> DENIED (`updatedAt == request.time` enforced).
8. Admin writing invalid category `"JunkFood"` to `/menu_items/m1` -> DENIED (category allowlist check).
9. Admin writing negative price `-5000` to `/packages/p1` -> DENIED (`price >= 0` enforced).
10. Admin writing oversized 10,000-char string to `heroTitle` -> DENIED (`size() <= 180` enforced).
11. Unauthenticated user attempting `list` on `/admins` -> DENIED (`allow read: if isAdmin()`).
12. Path poisoning with oversized doc ID (200 chars) on `/faq_items/{faqId}` -> DENIED (`isValidId(faqId)` fails).
