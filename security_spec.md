# KaushalLens Security Specification

## 1. Data Invariants
- Public registration via Google Sign-In can never assign `super_admin` role or `approved` status directly (except the bootstrapped owner email `sharkroy09@gmail.com` with `email_verified == true`).
- `users/{userId}` contains PII (`email`) and is readable strictly by the owner (`request.auth.uid == userId`) or a verified administrator.
- Every `list` query rule explicitly checks `resource.data` ownership/visibility or `isAdmin()`. No blanket `allow list: if isSignedIn()`.
- Instructors can inspect `assessments`, `practiceSessions`, and `learningProgress` strictly for learners linked via `instructorAssignments/{instructorId}_{learnerId}`.
- Every `create` and `update` enforces strict key allowlists, explicit string size limits, array size caps, regex ID guards, immutable ownership fields, and `request.time` timestamps.

## 2. Adversarial Test Payloads ("Dirty Dozen")
1. Self-escalation create on `users/{uid}` with `role: "super_admin"` -> DENIED.
2. Self-approval create on `users/{uid}` with `approvalStatus: "approved"` (non-owner email) -> DENIED.
3. Shadow field update on `users/{uid}` adding `isAdmin: true` -> DENIED.
4. Spoofed email read on `users/{otherUid}` with `email_verified: false` -> DENIED.
5. Blanket `list` on `users` by a learner -> DENIED.
6. Cross-learner `get` on `assessments/{id}` owned by another user -> DENIED.
7. Forged `learnerId` on `assessments` create -> DENIED.
8. Unassigned instructor `list` on `assessments` for unassigned learner -> DENIED.
9. Learner updating `score` on an existing terminal `assessments/{id}` -> DENIED.
10. Oversized 2KB document ID on `courses/{id}` -> DENIED.
11. Learner writing `platformSettings/global` -> DENIED.
12. Cross-learner read/write on `aiConversations/{id}` -> DENIED.
