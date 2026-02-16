# Hotel AURORA

Production-ready modern-minimal hotel website built with Next.js App Router, TypeScript, and Tailwind CSS.

## Stack
- Next.js 16 (App Router)
- TypeScript
- Tailwind CSS v4
- Prisma + PostgreSQL (optional; app works fully with mock data)
- Zod validation
- bcrypt password hashing
- Framer Motion (minimal reveal animations)
- lucide-react icons

## Brand + UI
- Hotel name: `Hotel AURORA`
- Style: Modern Minimal
- Colors:
  - Primary Red: `#C1121F`
  - White: `#FFFFFF`
  - Black: `#111111`
  - Neutral background: `#F6F6F6`
  - Border gray: `#EAEAEA`
- Typography: Inter only

## Implemented Routes
- Public:
  - `/`
  - `/rooms`
  - `/rooms/[slug]` (ISR: `revalidate = 3600`)
  - `/booking`
  - `/booking/success`
  - `/about`
  - `/amenities`
  - `/contact`
- API:
  - `POST /api/bookings`
  - `POST /api/contact`
  - `POST /api/admin/login`
  - `POST /api/admin/logout`
- Admin:
  - `/admin/login`
  - `/admin/dashboard`
  - `/admin/rooms`
  - `/admin/bookings`

## Security
- `/admin` route protection via `proxy.ts`
- Production HTTPS enforcement (`http -> https`) via `proxy.ts`
- Signed, httpOnly admin cookie session
- bcrypt credential verification
- Server-side Zod validation on booking, contact, and admin login endpoints
- CSRF guard for mutating API routes (Origin / Fetch-Site checks)
- In-memory rate limiter on booking, contact, and admin login endpoints
- Security headers in `next.config.ts`:
  - Content-Security-Policy
  - Strict-Transport-Security
  - X-Frame-Options
  - Referrer-Policy
  - Permissions-Policy
  - X-Content-Type-Options
  - Cross-Origin-Opener-Policy
  - Cross-Origin-Resource-Policy

## Data Strategy
- Default mode: mock data (`lib/data/mock.ts`) + in-memory booking store
- Optional DB mode: if `DATABASE_URL` is set, rooms/bookings repositories use Prisma adapters
- Production behavior: mock fallback is disabled when `NODE_ENV=production`; if `DATABASE_URL` is missing or database access fails, rooms/bookings reads resolve to empty and admin writes require DB

## Prisma (Optional)
Schema is in `prisma/schema.prisma` with models:
- `User`
- `Room`
- `RoomImage`
- `Booking`
- `Amenity`
- `RoomAmenity`

### Optional DB setup
1. Add a valid PostgreSQL URL to `.env`:
   - `DATABASE_URL=postgresql://...`
2. Run migrations:
   - `npm run prisma:migrate`
3. Regenerate client if needed:
   - `npm run prisma:generate`

## Environment
Copy `.env.example` to `.env` and set values:
- `DATABASE_URL` (optional)
- `FORMSPREE_FORM_ID`
- `CLOUDINARY_CLOUD_NAME` (for admin image uploads)
- `CLOUDINARY_API_KEY` (recommended, signed uploads)
- `CLOUDINARY_API_SECRET` (recommended, signed uploads)
- `CLOUDINARY_UPLOAD_PRESET` (optional fallback for unsigned uploads)
- `AUTH_SECRET`
- `ADMIN_USERNAME`
- `ADMIN_PASSWORD_HASH`
- `NEXT_PUBLIC_SITE_URL`

Note: if `ADMIN_PASSWORD_HASH` is in `.env`, escape `$` as `\$` (bcrypt hashes contain `$`).

Default demo admin credentials:
- Username: `admin`
- Password (used to create provided hash): `aurora123`

## SEO
- Metadata defaults in `app/layout.tsx`
- Per-page metadata on primary routes
- `app/sitemap.ts`
- `app/robots.ts`
- JSON-LD:
  - Hotel schema on Home
  - Room schema on room detail pages

## How to run locally
1. Install dependencies:
   - `npm install`
2. Start dev server:
   - `npm run dev`
3. Build production bundle:
   - `npm run build`
4. Run production server:
   - `npm run start`

## Contact Form (Formspree)
1. Create a form in Formspree.
2. Copy the form ID from the endpoint URL (`https://formspree.io/f/xxxx` -> `xxxx`).
3. Add it to `.env.local`:
   - `FORMSPREE_FORM_ID=xxxx`
4. Restart the dev server.
5. Submit the `/contact` form; it posts to `/api/contact`, and that route forwards to Formspree.

## Verification
- `npm run build` passes.
- `npm run dev` starts successfully.

## Security Scanner Config
- `config.yaml` includes endpoint discovery, CSRF pages/endpoints, brute-force endpoint, and required security header checks.
- For production scans, set `target.base_url` to your deployed HTTPS domain.
