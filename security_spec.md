# Marginalia Security Specification

## 1. Data Invariants
1. **Default Deny**: Any unmatched path is denied read and write access.
2. **Draft Confidentiality**: An article with `status == 'draft'` can only be read, listed, created, updated, or deleted by the verified blog owner (`request.auth.token.email_verified == true && request.auth.token.email == 'mshahid3845@gmail.com'`).
3. **Comment Parent Integrity**: A comment under `/articles/{articleId}/comments/{commentId}` may only be created on an existing `published` article, and `incoming.articleId` must match the path `articleId`.
4. **Comment Ownership**: Readers may only create comments with `authorId == request.auth.uid`, must have `email_verified == true`, and may only delete their own comments (or owner can moderate).
5. **Bookmark Isolation**: `/users/{userId}/bookmarks/{articleId}` is strictly private to `request.auth.uid == userId`. No other user (including other signed-in readers) may read, list, create, or delete another user's bookmarks.
6. **PII Isolation**: `/newsletterSubscribers/{subscriberId}` contains emails; `get`, `list`, `update`, and `delete` are strictly owner-only. Public `create` validates email syntax, size limits, exact keys, and server timestamp.
7. **Temporal & Schema Integrity**: Every string/array has strict size bounds; every create checks `hasAll` + `hasOnly`; every update checks `isValid[Entity]()` and `affectedKeys().hasOnly(...)`; all timestamps equal `request.time`.

## 2. The "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. **Unverified Admin Email Spoof**: Signed-in user with `email: 'mshahid3845@gmail.com'` and `email_verified: false` tries to create an article.
2. **Reader Draft Exfiltration**: Non-owner signed-in reader runs `list` on `/articles` without filtering `status == 'published'` or runs `get` on a `draft` article.
3. **Shadow Ghost Field on Article**: Owner creates an article with an extra unexpected key `isVerified: true`.
4. **Oversized Article Body / ID Poisoning**: Owner creates an article with a 200-character document ID containing spaces or a `body` exceeding 60,000 chars.
5. **Forged Article Timestamp**: Owner creates an article with client-supplied `createdAt: "2020-01-01T00:00:00Z"` instead of `request.time`.
6. **Impersonated Comment Author**: Signed-in reader A posts a comment with `authorId: "reader-B-uid"`.
7. **Comment on Unpublished Draft**: Signed-in reader posts a comment referencing a `draft` article ID.
8. **Cross-User Comment Delete**: Signed-in reader A attempts to delete reader B's comment.
9. **Cross-User Bookmark Read**: Signed-in reader A attempts `get` or `list` on `/users/readerB/bookmarks`.
10. **Unvalidated Bookmark Write**: Signed-in reader creates a bookmark with `category: "Sports"` (not in enum) or extra shadow field `role: "admin"`.
11. **Public Newsletter Scrape**: Unauthenticated or non-owner signed-in user attempts `get` or `list` on `/newsletterSubscribers`.
12. **Malformed Newsletter Email**: Visitor submits `{ "email": "not-an-email", "subscribedAt": request.time, "extra": 1 }` to `/newsletterSubscribers/bad`.
