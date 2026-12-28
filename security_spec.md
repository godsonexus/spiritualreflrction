# CALENDER Firestore Security Specification

## 1. Data Invariants
1. **Identity & RBAC Isolation**: Users cannot self-assign administrator roles. Admin privileges reside exclusively in `/admins/{adminUid}` or verified bootstrap email `godsonfc@gmail.com` (`email_verified == true`).
2. **PII Protection**: User profile records (`/users/{userId}`) containing email and personal preferences are readable and writable only by the verified owner (`request.auth.uid == userId`) or an administrator. Blanket `list` queries on `/users` are restricted to administrators.
3. **Subcollection Ownership**: All personal spiritual records (`personalEvents`, `rosaryProgress`, `novenaProgress`, `bibleNotes`, `intentions`) reside under `/users/{userId}/...` and enforce `ownerId == request.auth.uid == userId` on creation, immutability on update, and `resource.data.ownerId == request.auth.uid` on `list`.
4. **Public Catalog Integrity**: Official liturgical content (`dailyContent`, `novenas`, `officialEvents`, `prayers`, `articles`, `triestItems`, `galleryItems`, `magazineIssues`) and `appConfig` are writable exclusively by verified administrators (`isAdmin()`). Public `list` queries evaluate `resource.data.published == true || isAdmin()`.
5. **Article Engagement Atomicity**: Verified users may like/unlike (`/articles/{articleId}/likes/{userId}`) or comment (`/articles/{articleId}/comments/{commentId}`) on published articles using atomic batched counter updates (`likesCount`, `commentsCount` +/- 1) and increment `sharesCount` by +1 without mutating article body fields. Like records store no PII.
6. **Temporal & Schema Strictness**: Every entity validates exact required and allowed field sets, string length caps, bounded array sizes, and server timestamps (`request.time`).

## 2. Adversarial "Dirty Dozen" Payloads
1. **Self-Privilege Escalation**: Unprivileged user writes `/admins/{uid}` with `role: "super_admin"`. -> `PERMISSION_DENIED`
2. **Shadow Field Injection**: Authenticated user creates `/users/{uid}/personalEvents/{id}` with extra field `isOfficial: true`. -> `PERMISSION_DENIED`
3. **Unverified Email Spoof**: Caller with `email: "godsonfc@gmail.com"` and `email_verified: false` attempts admin write to `/dailyContent/2026-12-11`. -> `PERMISSION_DENIED`
4. **ID Poisoning Attack**: User creates document with 1,500-character ID or invalid characters (`../admin`). -> `PERMISSION_DENIED`
5. **Cross-Tenant Ownership Spoof**: User A attempts to create `/users/{userB}/intentions/{id}` with `ownerId: userB`. -> `PERMISSION_DENIED`
6. **Immutable Owner Tampering**: User updates `/users/{uid}/personalEvents/{id}` changing `ownerId` or `createdAt`. -> `PERMISSION_DENIED`
7. **Timestamp Forgery**: Client submits `createdAt: "2020-01-01T00:00:00Z"` instead of `request.time`. -> `PERMISSION_DENIED`
8. **PII Blanket Read**: User A attempts `get` or `list` on `/users/{userB}`. -> `PERMISSION_DENIED`
9. **Unbounded Array / Blob Exhaustion**: Admin/User attempts to submit a `logoDataUrl` > 250KB or `days` array > 30 items. -> `PERMISSION_DENIED`
10. **Unpublished Draft Leak**: Anonymous visitor runs `list` on `/dailyContent` without `published == true`. -> `PERMISSION_DENIED`
11. **Terminal / Type Poisoning**: User updates `rosaryProgress.currentStepIndex` with a string `"hacked"` instead of a number. -> `PERMISSION_DENIED`
12. **Unauthorized Branding Replacement**: Non-admin authenticated user attempts to overwrite `/appConfig/branding`. -> `PERMISSION_DENIED`
