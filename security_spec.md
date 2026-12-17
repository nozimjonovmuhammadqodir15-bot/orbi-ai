# Orbi AI Firestore Security Specification (Phase 0)

## 1. Data Invariants
1. **Strict Ownership (`userId` == `request.auth.uid`)**: Every `chats`, `memories`, `creations`, and `game_scores` document MUST belong to an authenticated, email-verified user (`request.auth.uid`), and `userId` is immutable after creation.
2. **PII Protection**: `users/{userId}` contains `email` and is readable/writable ONLY by `isOwner(userId)` or `isAdmin()`. Blanket `list` on `users` is restricted strictly to `isAdmin()`.
3. **Privilege Escalation Guard**: Regular users creating `/users/{userId}` CANNOT assign `role: 'admin'` or upgrade their own `plan` to `'pro' | 'plus' | 'vip'` unless `isAdmin()` verifies them. On updates, `role`, `plan`, `uid`, `email`, and `createdAt` are locked unless `isAdmin()`.
4. **No Arbitrary Fields (Shadow Update Defense)**: Every collection strictly enforces `hasOnly(...)` on `create` and `affectedKeys().hasOnly(...)` on `update`.
5. **Bounded Sizes & Temporal Integrity**: All document IDs match `^[a-zA-Z0-9_\\-]+$` (`<= 128` chars), all strings enforce explicit `.size()` caps, `chats.messages` lists are capped at `<= 100` entries, and `createdAt`/`updatedAt` timestamps MUST equal `request.time`.

## 2. The "Dirty Dozen" Attack Payloads
1. **Unauthenticated Write**: Creating `/chats/chat_1` with `auth: null` -> `PERMISSION_DENIED`.
2. **Unverified Email Spoof**: Creating `/users/attacker` with `email: 'rizayevasayyora9494@gmail.com'` and `email_verified: false` -> `PERMISSION_DENIED`.
3. **Self-Assigned Admin Privilege Escalation**: Creating `/users/user_1` with `role: 'admin', plan: 'vip'` -> `PERMISSION_DENIED`.
4. **Plan Elevation Update Attack**: Updating `/users/user_1` (`affectedKeys: ['plan', 'updatedAt']`) as non-admin -> `PERMISSION_DENIED`.
5. **Shadow / Ghost Field Injection**: Creating `/memories/mem_1` with an extra `isVerifiedAdmin: true` field -> `PERMISSION_DENIED`.
6. **Cross-Tenant Identity Spoofing**: Creating `/chats/chat_2` where `userId: 'victim_uid'` while signed in as `'attacker_uid'` -> `PERMISSION_DENIED`.
7. **Owner Mutation / Hijack**: Updating `/chats/chat_1` changing `userId` to `'attacker_uid'` -> `PERMISSION_DENIED`.
8. **ID Poisoning Attack**: Creating `/memories/` with a 200-char or invalid-character ID (`mem/../../admin`) -> `PERMISSION_DENIED`.
9. **Denial-of-Wallet String Overflow**: Creating `/memories/mem_over` with a 5,000-character `text` string (`> 500`) -> `PERMISSION_DENIED`.
10. **PII Blanket Read**: Calling `list` or `get` on `/users/victim_uid` while signed in as `'attacker_uid'` -> `PERMISSION_DENIED`.
11. **Temporal Forgery**: Creating `/game_scores/score_1` with a backdated client timestamp instead of `serverTimestamp()` (`request.time`) -> `PERMISSION_DENIED`.
12. **Security Alert Tampering**: Non-admin user reading or deleting `/admin_security_alerts/alert_1` -> `PERMISSION_DENIED`.
