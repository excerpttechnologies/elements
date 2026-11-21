# Elements Electromech Pvt. Ltd. — website and content platform

A full-stack corporate website for **Elements Electromech Pvt. Ltd. (EEPL)** with a
database-driven project catalogue and a private admin area for company content, imagery
and enquiries.

The public copy, project records, client names, policy statements and dated figures are
seeded from **“Elements Electromech Pvt Ltd - Company Profile_06.11.2026.pptx”**. The
profile is treated as a **source dated 6 November 2026**, not as a claim that every figure
or “ongoing” project is current today. Those caveats are shown on the public site and in
the admin area.

> The supplied PowerPoint is kept outside version control (`_source/` is ignored).
> The logo and the project photographs extracted from it live in `public/brand/` and
> `public/media/projects/` so the seeded site is reproducible.

---

## 1. Stack

- **Next.js 15 (App Router) + React 19 + TypeScript**
- **Prisma 6 + SQLite** for local development and verification
- **NextAuth (credentials, JWT sessions)** with bcrypt password hashing
- **Zod** validation on every public and admin write
- **Tailwind CSS v4** with a brand system derived from the supplied logo
- **Vitest** unit/integration tests, **Playwright** browser smoke tests
- Local-disk or S3-compatible media storage adapter
- Optional Resend email notification adapter

SQLite is used because no PostgreSQL server was available in the build environment. It is
fully migrated and seeded, and the entire app is verified against it. **Read section 8
before a production launch** — a corporate site with persistent admin uploads is better
served by PostgreSQL plus object storage.

### Structure

```
app/
  (site)/                 public pages and shared header/footer
  admin/login/            public staff sign-in screen
  admin/(dashboard)/      protected admin shell and CRUD screens
  api/                    inquiry, project read APIs, auth, CSV export
components/               public UI + admin forms
lib/
  actions/                authenticated server actions
  auth.ts                 NextAuth options and requireAdmin()
  content.ts              cached public content readers
  projects.ts             project filtering, sorting, pagination
  storage.ts              local / S3-compatible storage abstraction
  email.ts                best-effort inquiry notification
  validation.ts           Zod schemas
prisma/
  schema.prisma
  migrations/             committed migrations
  seed.ts                 idempotent source-content seed
scripts/create-admin.ts   safe first-admin bootstrap
tests/                    Vitest and Playwright tests
```

---

## 2. Local setup

Requirements: **Node.js 20.9+**, npm, and (for E2E) Google Chrome.

```bash
npm install
cp .env.example .env
```

Generate a session secret and put it in `.env`:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"
```

Set `NEXTAUTH_SECRET` to that value. Local defaults:

```dotenv
DATABASE_URL="file:./dev.db"
NEXTAUTH_URL="http://localhost:3000"
NEXT_PUBLIC_SITE_URL="http://localhost:3000"
```

Apply migrations, seed and create the first admin:

```bash
npm run db:deploy        # applies committed migrations
npm run db:seed          # idempotent; safe to rerun
ADMIN_EMAIL="you@example.com" \
ADMIN_PASSWORD="a-long-unique-password" \
ADMIN_NAME="Your Name" \
npm run admin:create
npm run dev
```

Open `http://localhost:3000`; admin sign-in is at `/admin/login`.

If port 3000 is occupied, run `npx next dev -p 3100` and set `NEXTAUTH_URL` to
`http://localhost:3100` for that process.

### Useful commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build / serve |
| `npm run db:migrate` | Create a development migration |
| `npm run db:deploy` | Apply committed migrations |
| `npm run db:seed` | Idempotent source-content seed |
| `npm run admin:create` | Create one admin from env vars |
| `npm run typecheck` | TypeScript |
| `npm run lint` | ESLint |
| `npm test` | Vitest unit/integration tests |
| `npm run test:e2e` | Playwright smoke tests (requires a build; see section 7) |

### First admin safely

`npm run admin:create`:

- requires `ADMIN_EMAIL` and `ADMIN_PASSWORD` (12+ characters), validates the address;
- hashes with bcrypt (cost 12) and creates an `ADMIN` account;
- refuses to overwrite an existing account;
- never seeds a default password and never prints the password back.

There is **no public registration**. Sessions expire after eight hours. Sign-in attempts
are rate-limited in memory (eight attempts per IP/email per 15 minutes). For a
multi-instance deployment, move the limiter to a shared store.

### Environment variables

| Variable | Required | Notes |
| --- | --- | --- |
| `DATABASE_URL` | yes | SQLite path locally; PostgreSQL URL in production |
| `NEXTAUTH_SECRET` | yes | Long random string |
| `NEXTAUTH_URL` | yes | Public origin, e.g. `https://www.example.com` |
| `NEXT_PUBLIC_SITE_URL` | yes | Used for canonical URLs, sitemap, Open Graph |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME` | bootstrap only | Not read by the running app |
| `EMAIL_PROVIDER` | optional | `resend` or `none` |
| `RESEND_API_KEY`, `INQUIRY_NOTIFICATION_TO`, `INQUIRY_NOTIFICATION_FROM` | optional | Required when `EMAIL_PROVIDER=resend` |
| `INQUIRY_RATE_LIMIT_PER_HOUR` | optional | Default `5`; `0` disables |
| `S3_ENDPOINT`, `S3_REGION`, `S3_BUCKET`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`, `S3_PUBLIC_BASE_URL`, `S3_FORCE_PATH_STYLE` | optional | If absent, uploads go to `public/uploads` |

---

## 3. Content provenance and rules applied

- **Profile locations only:** Mumbai and Bengaluru are used as labels. No street address,
  registration number, phone, email or social account was invented.
- **Dates:** project `sourceDate` is `2026-11-06`. Ongoing project statuses are
  `NEEDS_REVIEW` and display the caveat that they were ongoing at that date, not confirmed
  today.
- **Services kept distinct:** Plumbing/PHE, Fire Protection/Fire Fighting, Fire Alarm,
  Voice Evacuation and Swimming Pool Works. Projects are tagged only where the source lists
  the service. “External Services” on the Puravankara record was deliberately not mapped to
  a service line.
- **No ISO claim:** the quality policy says it strives to meet ISO-compliant
  management-system requirements. No certificate number or certificate asset was supplied,
  so no ISO certification is claimed.
- **Client names:** reproduced as a list; no logos, testimonials or endorsement are implied.
- **Source spellings preserved:** e.g. “Hirandnai”, “Oberoi Relaty”, “Bellaza”, and
  “Dombivili”, with review notes. Each is editable in the admin area.
- **Photographs:** only images confidently matched to their slides are attached to project
  records. Unmatched images (Kaynes, Raheja Commerzone, Lodha Supremus, Lodha School, Naval
  Officers Quarters) appear only in the profile photo archive with their supplied captions.
  Alt text describes the visible image, not an invented outcome.
- **No invented outcomes, metrics, certificates, employee titles or portraits.**

### Seeded catalogue

- 28 completed projects and 12 projects listed as ongoing on 6 November 2026
- 5 service lines
- 3 management bios, 4 dated figures
- 11 client/consultant names
- 5 accomplishments
- 7 HSE commitments and 4 quality commitments
- 13 source photographs
- page copy for home, about, vision, mission, policies, clients, projects,
  accomplishments, contact and the privacy draft

Running `npm run db:seed` again does not overwrite records already edited in the admin
area. Use a fresh database or Prisma Studio if you intentionally want to re-seed.

### Missing inputs EEPL must supply before launch

1. Verified public phone, email, office address and any registration identifiers.
2. Confirmation of current status for each “ongoing” project.
3. Spelling decisions for Hirandnai/Hiranandani, Oberoi Relaty, Bellaza, Dombivili and the
   trailing comma on Puravankara.
4. A current headcount and project count if the profile figures should be presented as
   current.
5. Authentic management portraits and titles, if they should be published.
6. Authorised client logos (none were supplied).
7. Higher-resolution project photographs and confirmation of the unmatched photo captions.
8. An ISO certificate only if one exists; otherwise leave the current caveat.
9. Privacy notice review by the company and its legal advisers, including entity details,
   retention period, data-request route and applicable jurisdiction.
10. Hosting, database, email and storage credentials.

---

## 4. Public site

| Route | Content |
| --- | --- |
| `/` | Hero, service lines, dated figures, featured projects, about/vision, HSE/quality, clients, inquiry CTA |
| `/about` | Company description, vision/mission, management bios, project organisation, dated workforce figures |
| `/services` and `/services/[slug]` | Five distinct service lines with source-limited descriptions |
| `/projects` | Database catalogue with search, combined filters, sort and pagination; photo archive |
| `/projects/[slug]` | Gallery, services, client/location/type/status, source date, verification note, related projects |
| `/hse`, `/quality` | Policy text with certification caveats |
| `/clients` | Typographic client names; approved logos only when attached |
| `/accomplishments` | Dated/qualified claims with verification badges |
| `/contact` | Inquiry form and verified-contact display when available |
| `/privacy` | Editable privacy draft marked for legal review |

Projects are fetched from the database with `published: true` and `status != ARCHIVED`.
Filters are reflected in the URL (`q`, `status`, `service`, `client`, `location`, `sort`,
`page`). Page size is 9 and page numbers are bounded.

### Enquiry handling

- Client-side required fields plus server-side Zod validation.
- Honeypot field; cross-origin browser POSTs rejected; fixed-window per-IP rate limiting.
- The inquiry is written to the database **before** notification is attempted.
- If email is unconfigured or the provider fails, the inquiry remains, the public request
  still succeeds, and the notification state is stored as `NOT_CONFIGURED` or `FAILED`.
- Public users cannot read inquiry records. Staff can triage status and internal notes and
  export filtered CSV data.

---

## 5. Admin area

`/admin` is protected by middleware and a server-side `requireAdmin()` check on every
mutation.

- **Dashboard:** database counts by status, new inquiries, content needing review, recent
  inquiries and audit activity.
- **Projects:** create/edit/delete, slug, status (Completed, Ongoing, On hold, Archived),
  featured/published flags, service links, source date, verification state/notes, gallery
  attachment, caption and order.
- **Services:** create/edit/delete with sort order and publish state. Deletion is blocked
  while projects reference the service.
- **Company content:** contact/location settings, page copy, HSE and quality commitments,
  dated figures, clients, team profiles and accomplishments.
- **Inquiries:** search, status filters, detail view, internal notes, CSV export.
- **Media:** validated upload (JPEG/PNG/WebP, max 5 MB, magic-byte check), alt text,
  project attachment, reference-safe deletion. Source-profile images are read-only.
- **Audit:** created/updated timestamps and admin ids on projects/services; an audit log
  records project, service, media, content and inquiry changes.

Publishing changes calls `revalidatePath` so public pages update without a redeploy.
There is no public signup and no public admin route except `/admin/login`.

---

## 6. Storage, email and security

### Media storage

- **Local (default):** writes to `public/uploads/`. This requires a persistent disk and a
  single writable Node instance. It is appropriate for local development and a simple
  VM/container deployment.
- **S3-compatible:** set the `S3_*` variables. The adapter uses AWS SDK v3's `PutObjectCommand`
  and `DeleteObjectCommand`; the bucket must serve objects at `S3_PUBLIC_BASE_URL`.
  Files are stored under `uploads/`; the seed images stay with the app under
  `public/media/`.

### Email

`lib/email.ts` is a provider abstraction. The included adapter posts to Resend's HTTP API
when `EMAIL_PROVIDER=resend` and the three related variables are present. It never throws
into the request path. Swap the adapter for another provider without changing the inquiry
flow. Because no email provider was available in the Gravity Index at build time, this is
an optional integration rather than a recommended vendor; configure whichever provider the
company approves.

### Security headers

`next.config.ts` sets `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`,
`Permissions-Policy`, a CSP and (in production) HSTS. The CSP currently allows inline
scripts because Next.js injects bootstrap scripts; tighten it with nonces in a later
hardening pass. Cookies are `httpOnly` and `secure` when served over HTTPS.

Secrets are read only on the server. API keys are never imported into client components.
Server actions validate input again even when the form has client-side checks.

---

## 7. Tests and verification

Run:

```bash
npm run typecheck
npm run lint
npm test
npm run build
```

The browser suite expects a production build and an admin account. The Playwright config
reuses a server already running on `http://localhost:3100`, otherwise it starts
`next start -p 3100` after a build.

```bash
npm run build
ADMIN_EMAIL="e2e@elements.local" \
ADMIN_PASSWORD="E2E-test-password-2026!" \
ADMIN_NAME="E2E Admin" \
npm run admin:create

E2E_ADMIN_EMAIL="e2e@elements.local" \
E2E_ADMIN_PASSWORD="E2E-test-password-2026!" \
npm run test:e2e
```

The test credential above is a **local fixture only**, not a production account. The spec
also has matching local fallbacks so the suite can run on a developer machine; override
both values in any shared environment.

The E2E suite exercises:

1. public project catalogue → project detail;
2. combined service/status filters reflected in the URL;
3. contact form → persisted inquiry (with email unconfigured);
4. mobile menu and no horizontal overflow at 375 px;
5. unauthenticated `/admin` redirect → sign-in;
6. authenticated admin → create/publish a project → public page → delete.

Unit/integration coverage: project filter parsing and combined query construction, inquiry
validation and DB persistence (including notification failure and honeypot/rate-limit
behaviour), upload validation, and admin authorization.

### CMS and administration

The admin area at `/admin` is a database-backed content platform, not a set of hard-coded
screens:

- **Pages** support drafts, review, approval, publishing, scheduling, unpublishing and
  archiving, with preview, duplication, homepage assignment, revision snapshots and
  per-page SEO. Pages are composed from 17 validated section types (hero, statistics,
  services, projects, about, HSE/quality, clients, CTA, image/text, gallery, team,
  testimonials, achievements, FAQ, contact, video and rich text).
- **Projects and services** retain their catalogues and detail pages, with search, filters,
  ordering, galleries, source verification, SEO fields, duplicate/archive controls and
  server-side publishing permission checks.
- **Navigation, redirects, branding, theme accent, social links, footer copy and default
  SEO** are managed from the admin area and revalidate the public layout.
- **Media** has collections, search and type filters, alt/caption editing, usage tracking,
  replacement and guarded deletion. Files are stored outside the database.
- **Inquiries/CRM** includes ownership, priority, category, follow-up dates, linked projects,
  internal notes, activity history, filtering and permission-gated CSV export.
- **Users and roles** are database-backed. Super Admin, Administrator, Content Editor,
  Project Manager, Inquiry Manager and Viewer presets are configurable, with per-account
  overrides. Every admin route and server action re-checks permissions.
- **Audit, reports, notifications and login history** are read from real database records.
  Page submissions create review notifications; new enquiries create inbox notifications.

Public pages revalidate after changes. Draft and unpublished records are never fetched by
public catalogue queries; private previews require an authenticated staff session and send
`noindex` headers.

### Verification performed for this handoff

- `npx prisma migrate deploy` on a **clean temporary database**: passed.
- `npm run db:seed`: passed (40 projects, 5 services, 13 media assets), and a second run
  created no duplicates.
- `npm run typecheck`: passed.
- `npm run lint`: passed.
- `npm test`: **28 tests passed** across 5 files.
- `npm run build`: passed.
- `npm run test:e2e`: **7 browser tests passed**, including page creation, section editing,
  private preview and publishing through the CMS.
- Public routes, sitemap, robots, project API, admin redirect and inquiry POST checked
  against the production server.
- No PostgreSQL server was available; the PostgreSQL production path is documented below
  but was not executed here.

---

## 8. Production deployment

### Recommended topology

Use a Node.js host that supports server-rendered Next.js and a **persistent database**.
Do not deploy the SQLite file to a serverless/read-only filesystem. For a public corporate
site with admin uploads, the recommended production configuration is:

1. **PostgreSQL** (managed service or self-hosted) with backups.
2. **S3-compatible object storage** for admin uploads.
3. HTTPS at a reverse proxy or hosting platform.
4. A transactional email provider approved by EEPL.

### Build and start

```bash
npm ci
npx prisma generate
npx prisma migrate deploy
npm run db:seed
npm run build
npm start
```

Set `NEXTAUTH_URL` and `NEXT_PUBLIC_SITE_URL` to the final HTTPS origin **before building**
(the public URL is used in metadata and the sitemap), and set a strong
`NEXTAUTH_SECRET`. Create the first admin with `admin:create` after migrations. Do not run
the seed against a database that already contains company edits unless you intend to add
only missing records.

### Switching to PostgreSQL

The committed migrations are SQLite-specific. Before production:

1. Change `provider = "sqlite"` to `provider = "postgresql"` in `prisma/schema.prisma`.
2. Point `DATABASE_URL` at the PostgreSQL instance.
3. Generate a PostgreSQL migration set in a clean environment (do not mix the SQLite
   migration SQL with Postgres): move or remove the SQLite migration folder and run
   `npx prisma migrate dev --name init_postgres`, then commit that migration set.
4. Run `npx prisma migrate deploy` and `npm run db:seed` on the target database.
5. Update search filters to use `mode: "insensitive"` on PostgreSQL string filters if
   case-insensitive search is required (Prisma's `contains` is case-sensitive on Postgres,
   while SQLite's `LIKE` is case-insensitive for ASCII).

Test the migration path on a staging database before launch.

### Operational notes

- **Rate limits are in-memory per process.** Use a shared store or an edge/WAF limiter if
  the site runs more than one instance.
- **Uploads on local disk** require persistent storage and backups; object storage is
  preferable for scaling.
- **Backups:** schedule database dumps and object-storage versioning. The seed images ship
  with the app, but admin uploads do not.
- **Email notifications are best-effort.** Monitor the admin `notificationStatus` column and
  the inquiry inbox.
- **Privacy:** the notice is draft copy for company and legal review. Add the legal entity,
  retention policy, data-request contact and jurisdiction-specific rights before relying on
  it.
- **Content review:** the site must not be presented as current company information until
  EEPL confirms ongoing statuses, figures, contact details and spelling decisions.

---

## 9. Content and image credits

Logo and project photographs: supplied EEPL company profile dated 6 November 2026.
Design references (Essenco India, Kasper India) were studied for layout and information
architecture only; no wording, code, assets or brand elements were copied.

The reference sites were not used as sources of EEPL facts. No invented addresses, phone
numbers, emails, ISO numbers, certifications, endorsements, employee names or project
outcomes are included.
