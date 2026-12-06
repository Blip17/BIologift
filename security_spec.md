# Security Specification — Biology Overdrive Firestore Rules

## 1. Data Invariants
1. **Identity Integrity**: Every document in `researchers/{uid}`, `users/{uid}/private/state`, and `activities/{eventId}` must carry `uid == request.auth.uid`, and `uid` cannot be reassigned on update.
2. **PII Isolation**: No email, phone number, or address is ever stored in `researchers/{uid}` or `activities/{eventId}`. Private user state lives under `users/{uid}/private/state` and is readable/writable strictly by the owner.
3. **Verified Identity**: Write operations and peer roster reads require `request.auth != null && request.auth.token.email_verified == true`.
4. **Temporal Integrity**: `createdAt`, `updatedAt`, and `lastSeen` must equal `request.time` on creation/update; `createdAt` is immutable after creation.
5. **Strict Payload Boundaries**: Every string field has explicit `.size()` bounds; every array has explicit `.size() <= MAX` bounds; ghost/extra fields are blocked by `keys().hasOnly(...)` and `affectedKeys().hasOnly(...)`. Optional `ipaState` map inside `users/{uid}/private/state` is strictly constrained by `isValidIpaState` to prevent shadow fields or oversized arrays.

## 2. Dirty Dozen Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Unauthenticated read on `researchers/{uid}`** -> Denied by `isSignedIn() && isVerified()`.
2. **Unverified email token trying to list `researchers`** -> Denied by `email_verified == true`.
3. **Identity Spoofing on `researchers/{otherUid}` create** -> Denied by `uid == request.auth.uid`.
4. **Shadow/Ghost Field Injection (`isAdmin: true`) on `researchers/{uid}`** -> Denied by `keys().hasOnly(...)`.
5. **1MB String Poisoning in `researcherName` or `currentActivity`** -> Denied by `.size() <= 40` / `.size() <= 80`.
6. **Document ID Poisoning (`/researchers/invalid$id!`)** -> Denied by `isValidId(uid)`.
7. **Forged `createdAt` or `lastSeen` timestamp (not `request.time`)** -> Denied by `== request.time`.
8. **Mutating immutable `createdAt` or `uid` on update** -> Denied by `incoming().createdAt == existing().createdAt` & `affectedKeys().hasOnly(...)`.
9. **Peer reading another user's `/users/{otherUid}/private/state`** -> Denied by `isOwner(uid)`.
10. **Unbounded array injection in `users/{uid}/private/state` or `ipaState`** -> Denied by `completedActivities.size() <= 50` and `isValidIpaState` bounds.
11. **Mutating or deleting someone else's `activities/{eventId}`** -> Denied by `allow update, delete: if false;`.
12. **Reading a non-public researcher doc (`isPublicProfile: false`) via list** -> Denied by `resource.data.isPublicProfile == true`.
