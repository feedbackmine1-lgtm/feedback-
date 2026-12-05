/**
 * Security Rules Verification Suite for Nabd Social
 * Verifies that all "Dirty Dozen" adversarial payloads return PERMISSION_DENIED.
 */

export interface DirtyPayloadTestCase {
  id: number;
  name: string;
  collectionPath: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  auth: { uid: string; email_verified: boolean } | null;
  payload?: Record<string, unknown>;
  expectedResult: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_TESTS: DirtyPayloadTestCase[] = [
  {
    id: 1,
    name: 'Shadow Field Injection on Post Create',
    collectionPath: '/posts/post_1',
    operation: 'create',
    auth: { uid: 'user_a', email_verified: true },
    payload: { authorId: 'user_a', isAdmin: true },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Identity Spoofing on Post Create',
    collectionPath: '/posts/post_1',
    operation: 'create',
    auth: { uid: 'user_a', email_verified: true },
    payload: { authorId: 'user_b', content: 'Spoofed post' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Unverified Email Write Attempt',
    collectionPath: '/users/user_a',
    operation: 'create',
    auth: { uid: 'user_a', email_verified: false },
    payload: { uid: 'user_a', displayName: 'Unverified' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'PII Cross-User Read Attempt',
    collectionPath: '/users/user_a/private/info',
    operation: 'get',
    auth: { uid: 'user_b', email_verified: true },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'ID Poisoning Attack',
    collectionPath: '/posts/invalid$id!@#',
    operation: 'create',
    auth: { uid: 'user_a', email_verified: true },
    payload: { authorId: 'user_a' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Denial-of-Wallet String Overflow',
    collectionPath: '/posts/post_1',
    operation: 'create',
    auth: { uid: 'user_a', email_verified: true },
    payload: { authorId: 'user_a', content: 'x'.repeat(5000) },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Timestamp Forgery on Create',
    collectionPath: '/posts/post_1',
    operation: 'create',
    auth: { uid: 'user_a', email_verified: true },
    payload: { authorId: 'user_a', createdAt: '1999-01-01T00:00:00Z' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Immortal Field Mutation on Update',
    collectionPath: '/posts/post_1',
    operation: 'update',
    auth: { uid: 'user_a', email_verified: true },
    payload: { authorId: 'user_b' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Orphaned Comment Creation on Non-Existent Post',
    collectionPath: '/posts/missing_post/comments/comment_1',
    operation: 'create',
    auth: { uid: 'user_a', email_verified: true },
    payload: { postId: 'missing_post', authorId: 'user_a', content: 'Hello' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Value Poisoning on Counter Update',
    collectionPath: '/posts/post_1',
    operation: 'update',
    auth: { uid: 'user_b', email_verified: true },
    payload: { likesCount: 'INVALID_NUMBER' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Unfiltered Blanket List Query on Private Scope',
    collectionPath: '/users/user_a/private',
    operation: 'list',
    auth: { uid: 'user_b', email_verified: true },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Terminal State Mutation on Closed LiveRoom',
    collectionPath: '/rooms/room_closed',
    operation: 'update',
    auth: { uid: 'user_b', email_verified: true },
    payload: { listenersCount: 99 },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 13,
    name: 'Forged Pre-Accepted Friend Request Create',
    collectionPath: '/friendRequests/fr_user_a__user_b',
    operation: 'create',
    auth: { uid: 'user_a', email_verified: true },
    payload: { id: 'fr_user_a__user_b', senderId: 'user_a', recipientId: 'user_b', status: 'accepted' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 14,
    name: 'Self Friend Request Prevention',
    collectionPath: '/friendRequests/fr_user_a__user_a',
    operation: 'create',
    auth: { uid: 'user_a', email_verified: true },
    payload: { id: 'fr_user_a__user_a', senderId: 'user_a', recipientId: 'user_a', status: 'pending' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 15,
    name: 'Sender Self-Accepting Pending Friend Request',
    collectionPath: '/friendRequests/fr_user_a__user_b',
    operation: 'update',
    auth: { uid: 'user_a', email_verified: true },
    payload: { status: 'accepted' },
    expectedResult: 'PERMISSION_DENIED',
  },
];
