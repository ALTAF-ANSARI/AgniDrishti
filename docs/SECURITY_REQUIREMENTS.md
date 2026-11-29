# System Security & Data Protection: AgniDrishti

## 1. Security Baseline & Philosophy
AgniDrishti processes environmental compliance data, satellite intelligence, and administrative penalty records. System security is engineered to ensure data integrity, credential isolation, and role-based protection while remaining lightweight and deployable within the 4-hour MVP constraint.

---

## 2. Credential Security & Environment Variables

### 2.1 Rule of Zero Client-Side Secret Leakage
The application utilizes external credentials and private database connection strings that must NEVER be exposed to the client browser:

```env
# -------------------------------------------------------------
# PRIVATE SERVER-ONLY ENVIRONMENT VARIABLES (DO NOT EXPOSE!)
# -------------------------------------------------------------

# PostgreSQL connection string containing credentials
DATABASE_URL="postgresql://postgres:SecurePassword123@localhost:5432/agnidrishti?schema=public"

# NASA FIRMS API Map Key
NASA_FIRMS_MAP_KEY="a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6"

# JSON Web Token secret for signing session cookies
JWT_SECRET="agnidrishti_academic_mvp_jwt_secret_key_2026_xyz"
```

### 2.2 Strict Prohibition on `NEXT_PUBLIC_`
- **Prohibited:** `NEXT_PUBLIC_NASA_FIRMS_KEY`, `NEXT_PUBLIC_DATABASE_URL`.
- Any variable prefixed with `NEXT_PUBLIC_` is inlined into the client-side JavaScript bundle by Next.js, allowing anyone inspecting browser source code to steal the credential.
- **Enforcement:** NASA API calls must execute exclusively in Next.js server route handlers (`app/api/**/route.js`) or server-side service modules (`lib/services/firmsService.js`).

---

## 3. Authentication & Session Management

### 3.1 Password Security
- Passwords stored in the `User` table are salted and hashed using **bcrypt** (`bcryptjs` library with cost factor 10).
- Plaintext passwords are never logged, stored in session tokens, or returned in API responses.

### 3.2 Session Strategy for 4-Hour Academic MVP
- Standard HTTP-only session cookies containing signed JWTs or encrypted session identifiers.
- Pre-seeded evaluation roles for quick academic demonstration:
  - Admin: `admin@agnidrishti.gov.in`
  - Sangrur District Officer: `sangrur.dc@agnidrishti.gov.in`
  - Field Officer: `flying.squad1@agnidrishti.gov.in`

---

## 4. Authorization & Tenancy Boundaries

### 4.1 Route Guard Middleware
Every sensitive route handler verifies caller credentials before processing mutations:
```javascript
// Example Server Guard Pattern
import { getSessionUser } from '@/lib/auth';

export async function POST(request) {
  const user = await getSessionUser(request);
  if (!user) {
    return Response.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  if (user.role !== 'ADMIN' && user.role !== 'DISTRICT_OFFICER') {
    return Response.json({ success: false, error: 'Forbidden: Insufficient privileges' }, { status: 403 });
  }

  // Continue execution...
}
```

### 4.2 District Data Isolation
- District Officers cannot alter incidents belonging to other districts.
- Enforced at the database query level:
  ```javascript
  const whereClause = user.role === 'ADMIN' ? {} : { districtId: user.districtId };
  ```

---

## 5. Input Validation & Injection Prevention

### 5.1 SQL Injection Prevention
- **Prisma ORM Protection:** Prisma translates object queries into parameterized SQL statements. Raw string concatenation in queries is strictly prohibited across the codebase.

### 5.2 Geospatial Coordinate Bounds Checking
All incoming coordinates (from manual creation or satellite feeds) are validated against Punjab's regional bounds:
- Latitude: $29.50^\circ \text{N} \le \text{lat} \le 32.50^\circ \text{N}$
- Longitude: $73.80^\circ \text{E} \le \text{lon} \le 76.90^\circ \text{E}$
- Prevents out-of-bounds erroneous or malicious coordinates from polluting the database.

---

## 6. Audit Logging & Non-Repudiation

To prevent tampering with environmental compliance records and challan histories:
1. Every state mutation (incident creation, officer assignment, verification submission, case resolution) triggers an append-only entry in `AuditLog`.
2. The `AuditLog` captures:
   - `entityType` ("INCIDENT", "ASSIGNMENT", "REVIEW")
   - `entityId`
   - `action` ("CREATE", "ASSIGN", "VERIFY", "RESOLVE")
   - `performedById`
   - `details` (JSON snapshot of changes)
   - `createdAt` (immutable server timestamp)
3. No API endpoints exist to update or delete `AuditLog` records.

---

## 7. Sensitive Ground Data Handling
- Farmer names and contact details collected during on-site field visits are treated as confidential administrative records.
- Evidence photo URLs are stored as relative application paths or verified image endpoints, never exposing local filesystem paths.
