# Security Specification — Admin-Only Firebase Rules

Firebase Firestore is used exclusively to manage authorized administrators (`/admins/{adminUid}`). All college catalog data (faculties, departments, academic settings, documents, and uploaded files) is stored on hosting.

## Threat Model & Payload Tests

### 1. Default Deny
- Any read or write outside `/admins/{adminUid}` (including `/faculties`, `/departments`, `/academicSettings`, `/academicDocuments`) MUST be denied.

### 2. Valid Admin Create (Allowed)
- Caller: Verified Google user (`email_verified == true`) who is either bootstrapped (`agphotography.in@gmail.com`) or exists in `/admins/$(request.auth.uid)`.
- Target: `/admins/uid_admin_2` (`isValidId` passes).
- Payload: `{ email: "dean@dac.edu.in", displayName: "Academic Dean", role: "admin", addedBy: request.auth.uid, createdAt: request.time }`.

### 3. Unauthenticated or Non-Admin Read/Write (Denied)
- Unauthenticated `get` / `list` / `create` / `delete` on `/admins/{adminUid}` -> DENIED.
- Verified non-admin user trying to read `/admins` or create their own admin doc -> DENIED.

### 4. Shadow Fields, Spoofed `addedBy`, Oversized Strings, or ID Poisoning (Denied)
- Payload with extra keys (`isSuperAdmin: true`) -> DENIED (`hasOnly`).
- Payload with `addedBy != request.auth.uid` -> DENIED.
- Payload with `role != "admin"` -> DENIED.
- Document ID longer than 128 chars or containing invalid chars -> DENIED (`isValidId`).

### 5. Self-Deletion Lockout & Immutability
- `update` on `/admins/{adminUid}` -> DENIED (`allow update: if false;`).
- `delete` where `adminUid == request.auth.uid` -> DENIED (prevents accidental self-lockout).
- Unbounded `list` without `limit <= 50` -> DENIED.
