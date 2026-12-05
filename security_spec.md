# Security Specification — Nabd Social (`security_spec.md`)

## 1. Data Invariants

1. **Authentication & Verification Gate**: Every write operation across all collections requires `request.auth != null` and `request.auth.token.email_verified == true`.
2. **PII Split Isolation**: User email addresses are strictly isolated inside `/users/{userId}/private/{docId}` and can only be read or written when `request.auth.uid == userId`. Public profiles at `/users/{userId}` never store email or phone numbers.
3. **Path ID & Regex Guard**: Every single-document target operation (`get`, `create`, `update`, `delete`) validates all path IDs with `isValidId(id)` (`id is string && id.size() <= 128 && id.matches('^[a-zA-Z0-9_\\-]+$')`).
4. **Master Gate Relational Sync**: Subcollections `/posts/{postId}/comments/{commentId}` and `/posts/{postId}/reactions/{reactionId}` verify the existence and `visibility == 'public'` status of parent `/posts/{postId}` on single-document operations, and verify `exists(/databases/$(database)/documents/users/$(request.auth.uid))` on creation.
5. **Strict Key & Size Enforcement**: Every `create` and `update` invokes `isValid[Entity](incoming())`, enforcing `keys().hasAll(...)`, `keys().hasOnly(...)`, type safety, and upper/lower string `.size()` bounds.
6. **Temporal Integrity**: All `createdAt` fields must equal `request.time` on creation and remain immutable (`incoming().createdAt == existing().createdAt`) on update. All `updatedAt` fields must equal `request.time` on create and update.
7. **Secure List Queries**: No blanket `allow list: if isSignedIn();` rules exist. Every `allow list` rule enforces a filter on `resource.data` (`existing().visibility == 'public'` or `existing().postId == postId`).
8. **Media Catalog Integrity**: `/mediaCatalog/{itemId}` enforces strict key/size/enum bounds via `isValidMediaCatalogItem(incoming())`, binds `uploaderUid == request.auth.uid`, validates `createdAt == request.time`, and restricts mutations to the original verified uploader or admin.
9. **Two-Factor SMS PII Isolation & Verification**: `/users/{userId}/twoFactorAuth/{docId}` isolates masked SMS 2FA settings strictly to the owning verified user (`request.auth.uid == userId && isVerifiedUser()`), blocks list queries (`allow list: if false;`), enforces immutable `uid`/`createdAt`, and never stores plaintext OTP codes.
10. **Post Administrative Status Integrity**: Optional `status` on `/posts/{postId}` is strictly validated as `'active' | 'pending' | 'archived'` (`<= 20` chars) via `isValidPost(incoming())`, and status mutations in `allow update` are strictly restricted to the verified post author or verified admin (`existing().authorId == request.auth.uid || isAdmin()`).
11. **Page Contact & Group/Page Attribution Integrity**: `/pages/{pageId}` optionally stores `website` (`<= 300`) and `phone` (`<= 40`) validated in `isValidPage`, and `/posts/{postId}` optionally records `pageId`/`groupId` (validated via strict ID regex) and `groupName` (`<= 100`) while keeping `authorId == request.auth.uid` immutable.
12. **Friend Request Approval Integrity**: `/friendRequests/{requestId}` enforces `senderId == request.auth.uid`, `recipientId != senderId`, and `status == 'pending'` on creation; only `recipientId` may transition a `pending` request to `accepted` or `rejected`; reads (`get` and `list`) are strictly scoped to the sender or recipient.
13. **Reactions & Comment Likes Duplicate Prevention**: `/posts/{postId}/reactions/{reactionId}` and `/posts/{postId}/comments/{commentId}/likes/{likeId}` bind document IDs strictly to `request.auth.uid` (`reactionId == request.auth.uid`, `likeId == request.auth.uid`) so one user can hold at most one reaction/like per post or comment/reply, while validating all 7 reaction types (`like`, `love`, `care`, `haha`, `wow`, `sad`, `angry`) and `reactionCounts` map bounds.

---

## 2. The "Dirty Dozen" Payloads

1. **Payload 1 (Shadow Field Injection on Post Create)**: Includes unauthorized `"isVerified": true` field on `/posts/post_1`. Rejected by `keys().hasOnly(...)`.
2. **Payload 2 (Identity Spoofing on Post Create)**: Authenticated as `user_a`, sets `"authorId": "user_b"`. Rejected by `data.authorId == request.auth.uid`.
3. **Payload 3 (Unverified Email Write)**: Authenticated user with `email_verified: false` attempts to create a profile. Rejected by `isVerifiedUser()`.
4. **Payload 4 (PII Cross-User Read)**: `user_b` attempts `get` on `/users/user_a/private/info`. Rejected by `request.auth.uid == userId`.
5. **Payload 5 (ID Poisoning Attack)**: Document ID contains spaces or special characters (`post$123!`). Rejected by `isValidId()`.
6. **Payload 6 (Denial-of-Wallet String Overflow)**: `content` field on `/posts/post_1` contains 5,000 characters (limit 2,000). Rejected by `data.content.size() <= 2000`.
7. **Payload 7 (Timestamp Forgery on Create)**: Client supplies past/future timestamp instead of `request.time` for `createdAt`. Rejected by `incoming().createdAt == request.time`.
8. **Payload 8 (Immortal Field Mutation on Update)**: Post author attempts to mutate `createdAt` or `authorId` during an update. Rejected by immutability checks.
9. **Payload 9 (Orphaned Comment Creation)**: User attempts to create a comment under `/posts/non_existent_post/comments/c1`. Rejected by Master Gate `exists(/databases/$(database)/documents/posts/$(postId))`.
10. **Payload 10 (Value Poisoning on Counter Update)**: Non-owner attempts to update `likesCount` on a post with a string `"999999"` or negative number. Rejected by `isValidPost(incoming())`.
11. **Payload 11 (Unfiltered Blanket List Query)**: Client queries `/posts` without `where('visibility', '==', 'public')`. Rejected by `existing().visibility == 'public'`.
12. **Payload 12 (Closed LiveRoom Mutation)**: User attempts to update listener count on a room after `isActive == false` (terminal state). Rejected by terminal state lock `existing().isActive == true`.
