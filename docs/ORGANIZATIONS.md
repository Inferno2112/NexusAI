# Module 4 — Organizations and workspaces

Run `npm ci` in backend after pulling the new test dependency. Review
`drizzle/0002_organizations.sql` and verify the target DATABASE_URL before
running `npm run db:migrate` in backend. This adds three tables and an enum.
Existing users start with no memberships. Sign in and create an organization
from the dashboard to become its owner.

## Access rules

An organization is the tenant boundary. Every workspace inherits its
organization's membership. Global admin status grants no organization access.
Membership checks run inside the same transaction as each scoped operation.
Organization row locks serialize writes per tenant. This trades some write
throughput for consistent authorization during role changes. Isolation is
enforced by API queries. Future queries must include the organization ID
even when a workspace UUID is known.

| Capability | Member | Admin | Owner |
| --- | --- | --- | --- |
| Read organization, roster and workspaces | Yes | Yes | Yes |
| Leave | Yes | Yes | No |
| Manage workspaces and ordinary members | No | Yes | Yes |
| Assign roles or remove admins | No | No | Yes |
| Rename or delete organization | No | No | Yes |

Creation inserts the organization and owner atomically. The owner cannot
be reassigned or removed. Deleting an organization cascades to memberships
and workspaces. User accounts and sessions survive.

## HTTP API

Use the existing bearer token and prefix all paths with `/api/v1/organizations`.
All IDs are UUIDs. Send JSON for POST and PATCH. Names are trimmed and
limited to 1–100 characters. Workspace names are unique ignoring case
within an organization. Unknown body fields are rejected.

| Path | Methods | Body |
| --- | --- | --- |
| / | GET, POST | POST accepts `{"name":"Acme"}` |
| /{org} | GET, PATCH, DELETE | PATCH accepts `{"name":"Acme Labs"}` |
| /{org}/members | GET, POST | POST accepts `{"email":"user@example.com","role":"member"}` |
| /{org}/members/{user} | PATCH, DELETE | PATCH accepts `{"role":"admin"}` or `{"role":"member"}` |
| /{org}/workspaces | GET, POST | POST accepts `{"name":"Research"}` |
| /{org}/workspaces/{workspace} | GET, PATCH, DELETE | PATCH accepts `{"name":"Notes"}` |

Adding an active account by registered email grants immediate access.
Role defaults to member. There is no invitation email or acceptance step.
DELETE on your own membership leaves the organization.

Successful creation returns 201. Other successes return 200 with the existing
API envelope. Invalid input returns 400, invalid sessions 401, insufficient
permissions 403, missing or inaccessible resources 404 and duplicates 409.

## Verification

Run `npm test` in backend with Node 24.24 or compatible. The tests build the
server, substitute an in-memory PGlite database, run the migration history
and exercise Express over loopback with signed tokens and seeded sessions.
Node's module mock API is experimental. This suite does not simulate
concurrent PostgreSQL connections. Run `npm run build` and `npm run lint`
in frontend.
