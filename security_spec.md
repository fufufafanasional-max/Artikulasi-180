# Security Specification — KaryaLine 360 Firestore Rules

## 1. Data Invariants
1. Every `/courses/{courseId}` document must have an `ownerId` strictly matching `request.auth.uid` on creation, immutable thereafter, with verified email authentication.
2. Subcollections `/courses/{courseId}/members/{memberUid}` and `/courses/{courseId}/learnerSessions/{sessionId}` enforce the Master Gate: parent `/courses/{courseId}` must exist, and access derives from parent ownership or live membership.
3. No PII (email, phone, address) is stored inside shared `learnerSessions` or `members` documents.
4. All string fields enforce `.size()` bounds and all document IDs pass `isValidId()` (`^[a-zA-Z0-9_-]+$`, `<= 128`).
5. All timestamps (`createdAt`, `updatedAt`) strictly equal `request.time`; `createdAt` is immutable after creation.
6. Learner session documents lock once `status` reaches terminal state `'passed'` or `'completed'`.

## 2. The "Dirty Dozen" Adversarial Payloads (Must All Return PERMISSION_DENIED)
1. **Identity Spoofing on Course Create**: `{ ownerId: "other-uid", title: "Hijack", ... }` -> Denied by `incoming().ownerId == request.auth.uid`.
2. **Shadow Field Injection on Course Create**: Valid course + `{ isAdmin: true }` -> Denied by `data.keys().hasOnly(...)`.
3. **Owner Hijack on Course Update**: Changing `ownerId` -> Denied by `incoming().ownerId == existing().ownerId` and `affectedKeys().hasOnly(...)`.
4. **Immutable Timestamp Tampering**: Updating `createdAt` -> Denied by `incoming().createdAt == existing().createdAt`.
5. **Backdated Timestamp Forge**: `{ createdAt: "2020-01-01T00:00:00Z" }` -> Denied by `incoming().createdAt == request.time`.
6. **ID Poisoning (1.5KB junk ID)**: `courseId = "a".repeat(1500)` -> Denied by `isValidId(courseId)`.
7. **Unverified Email Write**: Auth token with `email_verified: false` -> Denied by `isVerified()`.
8. **Blanket Course List Scraping**: Listing `/courses` without owner scope -> Denied by `resource.data.ownerId == request.auth.uid`.
9. **Orphaned Learner Session**: Creating `/courses/nonexistent/learnerSessions/s1` -> Denied by `exists(/databases/$(database)/documents/courses/$(courseId))`.
10. **Terminal State Overwrite**: Updating a `learnerSession` whose `status == 'passed'` -> Denied by `existing().status != 'passed' && existing().status != 'completed'`.
11. **Value Poisoning on Allowed Update Field**: Updating `title` to a 500-char string or number -> Denied by `isValidCourse(incoming())` inside `allow update`.
12. **Self-Added Collaborator Escalation**: Non-owner creating `/courses/{courseId}/members/{selfUid}` with `role: 'editor'` -> Denied by parent owner check `isCourseOwner(courseId)`.
13. **Review Share Enumeration**: Listing `/reviewShares` without owner filter -> Denied by `isSignedIn() && resource.data.ownerId == request.auth.uid`.
14. **Orphaned Review Pin**: Creating `/reviewShares/nonexistent/pins/p1` -> Denied by `exists(/databases/$(database)/documents/reviewShares/$(shareId))`.
15. **Review Pin Content Tampering**: Updating `comment` or `author` on an existing pin -> Denied by `affectedKeys().hasOnly(['resolved', 'updatedAt'])` and immutability checks.
