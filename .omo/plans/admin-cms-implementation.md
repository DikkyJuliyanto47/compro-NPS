# Implementation Plan: Admin CMS + Public Website Refactor

> **Last Updated**: 2026-06-01
> **Build Status**: ✅ All 35 tasks complete. Build verified with Docker PostgreSQL running (17 routes, TS clean)

## TODOs

### Phase 1: Foundation
- [x] 1. Pre-Flight (Read Next.js 16 docs)
- [x] 2. Environment Variables Setup
- [x] 3. Database Schema Migration + Seed
- [x] 4. Design Token Migration (globals.css)
- [x] 5. Font & Layout Migration (Montserrat + Inter)
- [x] 6. Install Dependencies (next-auth, shadcn, tiptap, etc.)
- [x] 7. Test Infrastructure Setup (vitest + playwright)
- [x] 8. Data Strategy / Query Layer (queries.ts)

### Phase 2: Public Website
- [x] 9. Layout Shell (TopNav, PageFooter, ScrollAnimator, AnimatedCounter, ProjectCarousel)
- [x] 10. Hero Section
- [x] 11. About Section
- [x] 12. Stats Bar
- [x] 13. Services Section
- [x] 14. Advantages Section
- [x] 15. Projects Carousel
- [x] 16. Process Timeline
- [x] 17. Clients Section
- [x] 18. Contact Section + API Route
- [x] 19. SEO & Metadata
- [x] 20. Shared Types & Utilities

### Phase 3: Admin CMS
- [x] 21. Authentication (NextAuth v5, login page, proxy)
- [x] 22. Admin Layout (sidebar, dashboard)
- [x] 23. Dashboard Page
- [x] 24. Content CRUD (list, create, edit + TipTap)
- [x] 25. Image Gallery (upload + management)
- [x] 26. Project CRUD
- [x] 27. Service CRUD
- [x] 28. SEO Management
- [x] 29. Contact Info Management
- [x] 30. Messages Inbox

### Phase 4: Cache & Security Integration
- [x] 31. Admin mutations → revalidatePath('/') integration (verify all admin actions call it)
- [x] 32. DOMPurify integration on public site (sanitizeHtml in rich text sections)

### Phase 5: Testing, Polish & Verification
- [x] 33. Test Execution (vitest + Playwright smoke test)
- [x] 34. Responsive Verification (9 breakpoints)
- [x] 35. Verification Gates (design fidelity, tokens, data, auth flows, CRUD flows)

---

## Objective
Build an Admin Content Management System for PT. Nusa Pratama Sejahtera's company profile website, and refactor the public-facing website to match the premium design handoff (`design/index.html`).

## Execution Order
**Phase 1 → Phase 2 → Phase 3 → Phase 4 → Phase 5**

Public site is built FIRST (Phase 2) with data from the seed script. This eliminates the "static data → rewrite to DB" risk — Phase 2 reads from DB from day one, seeded with design-matching demo content. Phase 4 only adds cache invalidation and sanitization, not rewiring.

---

# Phase 1: Foundation (Parallel Setup)

## 1.0 Pre-Flight: Read Next.js 16 Docs
**Goal**: Understand breaking changes before writing any code.
- Read `node_modules/next/dist/docs/01-app/02-guides/` for version 16 specific changes
- Specifically check: proxy/middleware API, `cacheTag`/`updateTag` API, image optimization, Server Actions changes
- **Fallback**: If `cacheTag`/`updateTag` APIs differ from assumed, fall back to `revalidatePath('/')` and `revalidateTag` from `next/cache`

## 1.1 Environment Variables Setup
**Goal**: Set up env vars for auth, DB, and uploads.

**Add to `.env`**:
```
NEXTAUTH_SECRET=<generate with openssl rand -base64 32>
NEXTAUTH_URL=http://localhost:3000
DATABASE_URL=postgresql://postgres:postgres@localhost:5433/nps_db
NEXT_PUBLIC_SITE_URL=http://localhost:3000
UPLOAD_DIR=public/uploads
```

## 1.2 Database Schema Migration
**Goal**: Reset DB, apply new Prisma schema matching PRD, seed admin user and demo content.

**PRD Models to Create**:
- `User` — add `password` field (hashed bcrypt), keep existing `Role` enum (SUPERADMIN, ADMIN, EDITOR)
- `ContentSection` — title, slug (unique), description (HTML), featuredImage, status (Draft/Published), timestamps
- `GalleryImage` — imageUrl, title, description, altText, timestamps
- `Project` — projectName, description (rich HTML), clientName, category, imageUrl, completionYear, status (Published/Draft)
- `Service` — serviceName, description (rich HTML), icon, displayOrder, timestamps
- `Client` — name, logoUrl, displayOrder, timestamps
- `SeoSetting` — pageSlug (unique), metaTitle, metaDescription, keywords, ogImage, canonicalUrl, timestamps
- `SiteSetting` — key (id), value
- `ContactMessage` — id (auto), name, email, company, subject, message, createdAt, read (boolean)

**Models to Remove**: `HeroSection`, `Portfolio`, `BlogPost`

**Action**:
1. Update `prisma/schema.prisma` with new models (keep PrismaPg adapter; output stays `../app/generated/prisma`)
2. `bunx prisma generate` — regenerate client
3. `bunx prisma migrate reset` — destroys old data (NO production data: local-only)
4. Create `prisma/seed.ts`: seed script with:
   - SUPERADMIN user: email=admin@nps.com, password=hashed("Admin123!")
   - ADMIN user: email=admin2@nps.com, password=hashed("Admin123!")
   - EDITOR user: email=editor@nps.com, password=hashed("Editor123!")
   - Demo content sections matching design handoff (hero, about, advantages, process, etc.)
   - 5 demo services matching design handoff
   - 6 demo projects matching design handoff
   - 8+ demo clients matching design handoff
   - Default contact info (KBD JL. GIOK 4..., +62 812-5206-0068, ptnusa.ps@gmail.com)
   - Default SEO settings
5. Add `"prisma": { "seed": "bunx tsx prisma/seed.ts" }` to `package.json`
6. Run seed: `bunx prisma db seed`
7. Verify admin user can log in via direct query

**Adapter note**: Keep `@prisma/adapter-pg` + `PrismaPg` in `app/lib/prisma.ts` — the existing pattern works. Do NOT switch to standard `@prisma/client` import.

## 1.3 Design Token Migration
**Goal**: Replace current CSS tokens with design handoff tokens.

**Changes**:
- `globals.css`: Replace accent `#0d9488` → `#00A651`, navy `#1e3a5f` → `#0A2A66`, add gold `#F4B400`
- Add/update CSS variables for `--accent-soft`, `--navy-soft`, `--gold`, etc.
- Update `@theme inline {}` block for Tailwind v4 config
- Add all utility classes from design handoff:
  - `.fade-up` / `.fade-up.in-view` — scroll-triggered animation
  - `.hero-grid` — grid overlay pattern
  - `.stats-row` / `.stat-item` — animated counters
  - `.carousel-wrap` / `.carousel-track` — project carousel
  - `.process-timeline` / `.process-step` — timeline
  - `.contact-grid` / `.contact-form` — contact section
  - `.pagefoot` — footer styles
  - `.btn-primary` / `.btn-secondary` — updated button styles with new accent
  - `.section-dark` — dark navy section background
  - `.service-card` — glassmorphism cards
  - `.adv-item` / `.adv-check` — advantages checkmark items
  - `.client-logo` — client grid items
  - `.map-placeholder` — map placeholder
  - Scrollbar hiding for carousel
  - Keyframe animations: `floatSlow`, `scrollPulse`, `gridPulse`
- Remove old utilities that don't match the handoff
- Update `.shadow-soft` and radius values to match design handoff

## 1.4 Font & Layout Migration
**Goal**: Replace typography with design handoff fonts.

**Changes**:
- `app/layout.tsx`: Replace `Sora` + `Plus Jakarta Sans` + `Geist Mono` with `Montserrat` + `Inter`
- Font variable mapping: `--font-display` → Montserrat (weight: 500,600,700,800), `--font-body` → Inter (weight: 300,400,500,600)
- Keep metadata title/description updated
- Remove `Geist_Mono` import
- Update `@theme inline {}` font references

## 1.5 Install Dependencies
**Goal**: Install all packages needed for the project.

**Admin CMS** (install now even though Phase 3 is later):
- `next-auth@beta` — authentication (use beta for Next.js 16 support)
- `@tiptap/react`, `@tiptap/starter-kit`, `@tiptap/extension-image`, `@tiptap/extension-link`, `@tiptap/extension-code-block`, `@tiptap/extension-text-align`, `@tiptap/extension-underline`
- `lucide-react` — icons
- `isomorphic-dompurify` — HTML sanitization for public rendering
- `bcryptjs` and `@types/bcryptjs` — password hashing
- `sonner` — toast notifications (admin UX)

**Install ShadCN**: Follow Tailwind v4 compatible init (may need manual config — ShadCN stable may not fully support Tailwind v4 yet). Add components: button, card, input, label, dialog, table, form, sheet, dropdown-menu, avatar, badge, separator, skeleton, toast/sonner, command, popover, scroll-area.

**Dev**:
- `vitest`, `@testing-library/react`, `jsdom`, `happy-dom` — test infrastructure
- `@playwright/test` — login smoke test and responsive verification

## 1.6 Test Infrastructure Setup
**Goal**: Set up vitest and a smoke test.

1. Install vitest + related deps
2. Add test scripts to package.json: `"test": "vitest run"`, `"test:watch": "vitest"`
3. Create `vitest.config.ts`
4. Create example test (e.g., `app/lib/__tests__/queries.test.ts` — tests that Prisma client can import without error)
5. Verify `npm test` runs

## 1.7 Data Strategy for Phase 2
**Goal**: Establish how Phase 2 components fetch data from DB (not static data).

**Pattern** (all Phase 2 server components follow this):
```ts
// app/lib/queries.ts — central query layer
import { prisma } from '@/app/lib/prisma'
import { unstable_cacheTag as cacheTag } from 'next/cache'

export async function getContentSection(slug: string) {
  'use cache'
  cacheTag('content')
  return prisma.contentSection.findUnique({ where: { slug } })
}
```

Every Phase 2 section component imports from this query layer. The seed script ensures demo data exists. This eliminates the "static then rewrite" anti-pattern.

---

# Phase 2: Public Website (CMS-Driven from Start)

All Phase 2 components are **server components** that fetch data from the seeded database. The public page is a single `app/page.tsx` that composes all sections. Each section is a separate component in `app/components/`.

## 2.1 Layout Shell + Shared Components
**Goal**: Build the shared layout structure.

**Components**:
- `app/components/TopNav.tsx` — Sticky nav with logo, links, CTA button, mobile hamburger toggle
- `app/components/PageFooter.tsx` — Full footer with logo, copyright, contact info
- `app/components/ScrollAnimator.tsx` — Client component: IntersectionObserver for fade-up animations
- `app/components/AnimatedCounter.tsx` — Client component: animated number counter
- `app/components/ProjectCarousel.tsx` — Client component: carousel with horizontal scroll, nav arrows, dots

**Data**: Logo text, navigation links from SiteSetting; footer info from SiteSetting.

## 2.2 Hero Section
**Goal**: Match `design/index.html` hero exactly — DB-driven.

**Component**: `app/components/HeroSection.tsx`
**Data source**: `ContentSection` where slug="hero" (title, description, featuredImage), SiteSetting for badge text
**Implementation**:
- Full-height hero with navy background + background image
- Floating decorative circles and grid lines (pure CSS)
- Badge pill: "● Engineering Excellence Since 2009"
- Headline with gradient-accent `<em>` text (e.g., "Maritime & Industrial")
- Subtitle lead text
- CTA buttons: "Request a Consultation" (primary), "View Our Services" (outline)
- Scroll indicator at bottom (CSS animation)

## 2.3 About Section
**Goal**: Match about section from design handoff — DB-driven.

**Component**: `app/components/AboutSection.tsx`
**Data source**: `ContentSection` where slug="about" (title, description), SiteSetting for stat numbers
**Implementation**:
- 2-column grid: visual SVG illustration + text content
- Visual: navy gradient background, inline SVG engineering diagram, grid overlay, floating badge "15+ Years"
- Text: section label ("About NPS"), heading, 2 paragraphs, 3 stat counters (AnimatedCounter component)
- Stat values: Projects Completed, Engineering Team, On-Time Delivery from SiteSetting

## 2.4 Stats Bar
**Goal**: Dark navy section with 4 animated counters.

**Component**: `app/components/StatsBar.tsx`
**Data source**: SiteSetting key-value pairs (years_experience, projects_delivered, engineers_count, certifications)
**Implementation**:
- Dark navy section background (`.section-dark`)
- 4-column stats row: Years Experience, Projects Delivered, Engineering Professionals, Certifications
- AnimatedCounter component triggers on scroll
- Suffix "+" after each number

## 2.5 Services Section
**Goal**: Gray section with 5 service cards from DB.

**Component**: `app/components/ServicesSection.tsx`
**Data source**: `Service` model ordered by displayOrder
**Implementation**:
- Gray section background (`.section-gray`)
- Centered heading: "Our Services" / "Comprehensive Engineering Capabilities"
- Responsive grid (3-col desktop, 2-col tablet, 1-col mobile)
- Service cards: colored icon background (green/navy/gold/teal/slate based on index), title, description
- Card hover effect: top accent bar, lift
- Icon mapping: service name → predefined SVG icon set (piping, structure, electrical, general, trading)

## 2.6 Advantages Section
**Goal**: "Why Choose NPS" with 6 checklist items.

**Component**: `app/components/AdvantagesSection.tsx`
**Data source**: `ContentSection` where slug="advantages" (title, description)
**Implementation**:
- Light section background
- Centered heading
- 3-column grid (2-col tablet, 1-col mobile)
- Each item: green checkmark circle ✓ + title + description
- Items: Experienced Team, Industry Standards, Maritime Expertise, QA Focus, Safety Culture, End-to-End Support

## 2.7 Projects Carousel
**Goal**: Carousel-based project showcase.

**Component**: `app/components/ProjectsSection.tsx`
**Data source**: `Project` model (only published projects)
**Implementation**:
- Gray section background
- Centered heading: "Featured Projects" / "Delivering Excellence Across Industries"
- ProjectCarousel client component:
  - Horizontal scroll carousel with `scroll-snap-type: x mandatory`
  - Project cards: gradient background with SVG icon, tag (uppercase), title, description
  - Prev/next arrow buttons + dot indicators (recalc on resize)
  - 3 items desktop, 2 tablet, 1 mobile
  - Hide nav if <2 projects
- Fallback text if no projects

## 2.8 Process Timeline
**Goal**: 6-step vertical process timeline.

**Component**: `app/components/ProcessSection.tsx`
**Data source**: `ContentSection` where slug="process"
**Implementation**:
- Light section background
- Centered heading: "Our Working Process" / "How We Deliver Engineering Solutions"
- Vertical timeline with left-aligned numbered circles
- Steps: Consultation, Engineering Design, Fabrication, Installation, Testing & Commissioning, Maintenance Support
- First 2 steps marked "completed" (green circle with white number)
- Vertical gradient line connecting all steps
- Scroll-triggered fade-up on each step

## 2.9 Clients Section
**Goal**: Grid of client logo placeholders.

**Component**: `app/components/ClientsSection.tsx`
**Data source**: `Client` model ordered by displayOrder
**Implementation**:
- Gray section background
- Centered heading: "Clients & Partners" / "Trusted by Industry Leaders"
- 4-column grid (2-col mobile)
- Client cards: uppercase label, border, hover effect (green border + green background tint)
- Handle <4 clients gracefully (centering)

## 2.10 Contact Section
**Goal**: Dark navy contact section with info + form.

**Component**: `app/components/ContactSection.tsx`
**Data source**: SiteSetting for contact info
**API endpoint**: `app/api/contact/route.ts` — POST handler (UNPROTECTED — public-facing)
  - Validates fields (name required, email required, message required)
  - Stores in ContactMessage table
  - Returns success/error JSON
  - Rate limiting note: none for v1 (document as known limitation)

**Implementation**:
- Dark section background (`.section-dark`)
- 2-column grid: contact details left, form right
- Left: Company name, Address (with map pin icon), Phone (phone icon), Email (mail icon), NPWP — each with gold icon background
- Right: Contact form — Full Name, Company, Email, Subject, Message — all with labels
- Submit sends POST to `/api/contact`, shows success toast on response
- Form validation (required fields, email format)
- Map placeholder below: gray gradient box with address text
- Form uses `useActionState` or client-side fetch

## 2.11 SEO & Metadata
**Goal**: Dynamic SEO from database.

**Component**: Metadata generation in `app/layout.tsx` and `app/page.tsx`
**Data source**: `SeoSetting` model (fallback to hardcoded defaults)
**Implementation**:
- `generateMetadata` function in layout/page
- Dynamic `<title>`, `<meta name="description">`, OG tags, canonical URL
- Uses database SEO settings per page slug

## 2.12 Shared Types & Utilities
**Goal**: Create shared code for all components.

**Create**:
- `app/lib/types.ts` — TypeScript interfaces for all models (mirrors Prisma)
- `app/lib/queries.ts` — Central data fetching layer (all DB calls go here)
- `app/lib/sanitize.ts` — DOMPurify config for rich text rendering (Phase 4.3)
- `app/components/sections.tsx` — Section wrapper components with consistent spacing

---

# Phase 3: Admin CMS (Dashboard + CRUD)

## 3.1 Authentication
**Goal**: Secure admin login with NextAuth.

**Implementation**:
- `pages/api/auth/[...nextauth].ts` (or `app/api/auth/[...nextauth]/route.ts` depending on Next.js 16 API)
- CredentialsProvider: check email + bcrypt.compare(password, stored hash)
- JWT session strategy
- Login page at `/admin/login` — simple centered card with email/password inputs + error display
- `proxy.ts` (Next.js 16 middleware replacement) to protect `/admin/*` routes:
  - Check session exists
  - Check role permissions for sensitive routes
  - Redirect to `/admin/login` with callback URL if unauthorized
  - Return 403 for unauthorized role on API routes
- Logout button in admin sidebar
- Error states: invalid credentials → show error message, network error → show retry prompt

**RBAC Enforcement**:
- SUPERADMIN: full access + user management (view users, change roles)
- ADMIN: all content operations (create/edit/delete/publish all models)
- EDITOR: create/edit content only — cannot publish/unpublish, cannot delete, cannot manage users/seo/settings
- UI enforcement: hide delete/publish buttons for EDITOR role; disable settings/SEO/users nav items
- API enforcement: check role before mutation actions

## 3.2 Admin Layout
**Goal**: Admin dashboard shell with sidebar.

**Component**: `app/admin/layout.tsx` — wraps all admin pages
- ShadCN Sidebar component (collapsible)
- Navigation links: Dashboard, Content, Images, Projects, Services, SEO, Contact Info, Messages
- Active route highlighting
- User avatar + role badge in sidebar header (from session)
- Responsive: sidebar collapses to icon-only on narrow screens (<1024px)
- Top bar: page title + breadcrumbs

## 3.3 Dashboard Page
**Goal**: Admin overview with key stats and quick actions.

**Component**: `app/admin/(dashboard)/page.tsx`
**Data**: Aggregation queries:
- `COUNT(content_sections)`, `COUNT(gallery_images)`, `COUNT(projects)`, `COUNT(contact_messages)`
- `MAX(updatedAt)` across all content models
**UI**:
- Stats cards (ShadCN Card): icon + number + label
- Quick action buttons: Add Content, Upload Images, Create Project
- "Last updated" timestamp display
- Recent messages list (latest 5 unread)

## 3.4 Content Management (CRUD)
**Goal**: Full CRUD for ContentSection model.

**Pages**:
- `app/admin/content/page.tsx` — table listing
- `app/admin/content/new/page.tsx` — create form
- `app/admin/content/[id]/edit/page.tsx` — edit form

**Table features**:
- ShadCN Table: Title, Slug, Status (badge: Draft/Published), Last Updated, Actions
- Search by title, filter by status
- Publish/Unpublish inline toggle (calls Server Action)
- Delete with confirmation dialog (ShadCN AlertDialog)
- Pagination (10 per page)

**Form features**:
- Title (Input), Slug (Input, auto-generated from title with edit option)
- Description: TipTap rich text editor
  - Toolbar: H1-H6, Bold, Italic, Underline, Bullet list, Numbered list, Link, Image embed, Align left/center/right, Code block
  - Loading state while TipTap initializes
- Featured Image: image picker (select from GalleryImage or external URL)
- Status: Select dropdown (Draft/Published)
- Save button → Server Action → revalidateTag → redirect to listing

**Validation**: Title required, slug unique (check before save), max lengths

## 3.5 Image Gallery
**Goal**: Image upload and management.

**Page**: `app/admin/images/page.tsx`
**Storage**: `public/uploads/` — files saved to disk, served by Next.js

**Upload features**:
- Drag & drop zone (ShadCN with visual drop indicator)
- File picker (accept=".jpg,.jpeg,.png,.webp")
- Multi-file upload
- Preview thumbnails while uploading
- Upload progress bar per file
- Validation: JPG/JPEG/PNG/WEBP only, max 10MB, slugify filenames (remove spaces, special chars → hyphens)
- Upload → create GalleryImage record + save file → show success toast

**Gallery features**:
- Grid view with image thumbnails
- Click to view in lightbox modal (full-size preview)
- Edit metadata dialog: Title, Description, Alt Text
- Delete with confirmation → removes file from disk + DB record
- Search by title, filter by date

## 3.6 Project Portfolio
**Goal**: CRUD for Project model.

**Pages**: Similar pattern to Content CRUD (table + form)
- `app/admin/projects/page.tsx`
- `app/admin/projects/new/page.tsx`
- `app/admin/projects/[id]/edit/page.tsx`

**Form fields**: Project Name, Description (TipTap), Client Name, Category (text), Image (picker), Completion Year (number input)
**Table**: Sort by completion year, filter by category
**Publish/Unpublish**: Inline toggle with updateTag

## 3.7 Service Management
**Goal**: CRUD for Service model.

**Pages**: `app/admin/services/page.tsx` (table + inline forms or modal)
**Form fields**: Service Name, Description (TipTap), Icon (select from predefined set with visual preview), Display Order (number)
**Reordering**: Up/down buttons or drag handles for displayOrder
**Table**: Order by displayOrder, show icon preview

## 3.8 SEO Management
**Goal**: Edit SEO settings per page.

**Pages**: `app/admin/seo/page.tsx`
**Table**: List all SeoSetting records with page slug
**Form**: Meta Title, Meta Description (textarea), Keywords (text), OG Image (image picker), Canonical URL
**Preview**: Show "search result preview" card (title in blue, URL in green, description snippet)

## 3.9 Contact Info Management
**Goal**: Edit company contact information.

**Pages**: `app/admin/contact/page.tsx`
**Form fields**: Company Name, Address, Email, Phone, WhatsApp, Google Maps Link, Social Media Links (multiple)
**Storage**: SiteSetting key-value pairs (one form → multiple setting updates)

## 3.10 Messages Inbox
**Goal**: View contact form submissions.

**Pages**: `app/admin/messages/page.tsx`
**Table**: Name, Email, Subject, Date, Read/Unread indicator
**Click to view**: Full message detail (name, email, company, subject, message, date)
**Actions**: Mark as read/unread, Delete
**Empty state**: "No messages yet" illustration
**Search**: By name, email, subject

---

# Phase 4: Cache & Security Integration

## 4.1 updateTag Integration
**Goal**: Admin edits instantly reflect on public site.

**Implementation**:
- All data-fetching functions in `app/lib/queries.ts` use `'use cache'` + `cacheTag('content')`
- All admin Server Actions call `updateTag('content', 'max')` after successful mutations
- This ensures the public site cache is invalidated immediately when admin makes changes

## 4.2 DOMPurify for Rich Text Rendering
**Goal**: Safely render TipTap HTML on public site.

**Implementation**:
- `app/lib/sanitize.ts`: Configure DOMPurify to allow:
  - Elements: h1-h6, p, strong, em, u, ul, ol, li, a (href), img (src), pre, code, blockquote, div, span, br
  - Attributes: href, src, alt, class, style (text-align only)
  - URLs: restrict to http/https (no javascript:)
- Use in Phase 2 components via `sanitizeHtml(content.description)` before `dangerouslySetInnerHTML`

---

# Phase 5: Testing, Polish & Verification

## 5.1 Test Execution
- `npm test` passes (vitest)
- Login flow: Playwright smoke test
  - Valid credentials → session cookie set, redirected to `/admin`
  - Invalid credentials → error message shown, no session
- Build: `npm run build` passes (next build)

## 5.2 Responsive Verification
Check at all 9 breakpoints: 360, 390, 430, 600, 820, 1024, 1366, 1440, 1920px
Verify:
- Zero horizontal overflow at each
- Navigation collapses correctly on mobile (<920px)
- Carousel shows correct item count per breakpoint
- Contact form rows collapse on narrow screens (<600px)
- Admin sidebar collapses on <1024px

## 5.3 Verification Gates
- [ ] **Design fidelity (visual)**: Playwright screenshot comparison at 1440px — each section visually matches `design/index.html` with no major layout shifts, wrong colors, or missing elements
- [ ] **Design tokens correct**: Computed CSS values — `--accent`=`#00A651`, `--navy`=`#0A2A66`, `--gold`=`#F4B400`, font-family Montserrat (`--font-display`) + Inter (`--font-body`) via Playwright computed style check
- [ ] **Public site renders without JS**: curl/grep returns all section headings (Hero, About, Services, Projects, etc.)
- [ ] **Fonts correct**: Montserrat + Inter loaded (check computed style via Playwright)
- [ ] **Seed data exists**: Public page shows exactly 5 services, 6 projects, 8+ clients, and hero/about/advantages/process content matching design handoff names
- [ ] **Old models removed**: No HeroSection, Portfolio, BlogPost in schema
- [ ] **Password hashing**: Stored user password is bcrypt hash, not plaintext
- [ ] **Login valid**: Correct email/password → session cookie set, redirected to /admin
- [ ] **Login invalid**: Wrong password → error message, no session
- [ ] **Unauthenticated redirect**: /admin/* → /admin/login with callback
- [ ] **RBAC UI enforcement**: EDITOR cannot see delete/publish buttons; cannot access /admin/seo or /admin/contact
- [ ] **RBAC API enforcement**: EDITOR API mutation attempts → 403
- [ ] **Content CRUD**: Create → edit → delete content section works
- [ ] **Image upload valid**: Upload JPG/PNG → stored in /public/uploads, DB record created
- [ ] **Image upload invalid**: Non-image file or >10MB → rejected with error
- [ ] **Image file cleanup**: Delete image → file removed from disk + DB record deleted
- [ ] **Publish/unpublish lifecycle**: Draft not visible on public site, Published visible; toggle works
- [ ] **Admin edits on public site**: Change content in admin → public page shows updated content immediately
- [ ] **Contact form submission**: Fill form → submit → stored in DB → appears in admin inbox
- [ ] **SEO in `<head>`**: Set meta title in admin → curl public page shows correct `<title>`
- [ ] **Services reorder**: Change display order → public site reflects new order
- [ ] **Empty states**: Zero-content tables show empty state message (not broken layout)
- [ ] **Form validation**: Admin forms reject empty required fields
- [ ] **No console errors**: Zero errors on admin and public pages (Playwright)
- [ ] **Build succeeds**: `npm run build` exits 0
- [ ] **No horizontal overflow**: All 9 breakpoints clean (Playwright)

---

# Delegation Strategy (task categories)

Each unit maps to a `task(category=...)` for Sisyphus-Junior:

- `visual-engineering` — UI, CSS, design-fidelity components
- `deep` — Complex logic, state machines, auth, schema, data layer
- `quick` — Simple install/config, single-file changes, trivial modifications
- `unspecified-high` — Standard CRUD pages, moderate complexity
- `writing` — Docs, comments, prose

## Phase 1 — Foundation
| Unit | Category | Load Skills | Description |
|------|----------|-------------|-------------|
| 1.1 (Env vars) | `quick` | — | Create .env entries |
| 1.2 (Schema) | `deep` | — | Rewrite prisma schema, reset migration, create seed script, configure package.json |
| 1.3 (CSS Tokens) | `visual-engineering` | `frontend-ui-ux` | globals.css rewrite with new tokens + all design utilities |
| 1.4 (Fonts) | `visual-engineering` | `frontend-ui-ux` | layout.tsx font swap + metadata update |
| 1.5 (Deps) | `quick` | — | Install all npm packages |
| 1.6 (Test Infra) | `quick` | — | vitest setup + example test |
| 1.7 (ShadCN) | `quick` | — | ShadCN init + add components |
| 1.8 (Query layer) | `deep` | — | Create app/lib/queries.ts with cacheTag pattern |

## Phase 2 — Public Site
| Unit | Category | Load Skills | Description |
|------|----------|-------------|-------------|
| 2.1 (Layout Shell) | `visual-engineering` | `frontend-ui-ux` | TopNav, PageFooter, ScrollAnimator, AnimatedCounter, ProjectCarousel |
| 2.2 (Hero) | `visual-engineering` | `frontend-ui-ux` | HeroSection component |
| 2.3 (About) | `visual-engineering` | `frontend-ui-ux` | AboutSection with inline SVG |
| 2.4 (Stats Bar) | `visual-engineering` | `frontend-ui-ux` | StatsBar with AnimatedCounter integration |
| 2.5 (Services) | `visual-engineering` | `frontend-ui-ux` | ServicesSection with cards |
| 2.6 (Advantages) | `visual-engineering` | `frontend-ui-ux` | AdvantagesSection with checkmark items |
| 2.7 (Carousel) | `visual-engineering` | `frontend-ui-ux` | ProjectsSection with ProjectCarousel logic |
| 2.8 (Process) | `visual-engineering` | `frontend-ui-ux` | ProcessSection timeline |
| 2.9 (Clients) | `visual-engineering` | `frontend-ui-ux` | ClientsSection grid |
| 2.10 (Contact) | `visual-engineering` | `frontend-ui-ux` | ContactSection + form UI |
| 2.10b (API route) | `quick` | — | `/api/contact/route.ts` POST handler |
| 2.11 (SEO) | `unspecified-high` | — | generateMetadata with DB SEO settings |
| 2.12 (Types) | `quick` | — | app/lib/types.ts, shared interfaces |

## Phase 3 — Admin CMS
| Unit | Category | Load Skills | Description |
|------|----------|-------------|-------------|
| 3.1 (Auth) | `deep` | — | NextAuth, proxy, login page, RBAC helpers |
| 3.2 (Admin Layout) | `visual-engineering` | `frontend-ui-ux` | Admin sidebar + topbar |
| 3.3 (Dashboard) | `unspecified-high` | — | Stats cards + quick actions |
| 3.4 (Content CRUD) | `deep` | — | Full CRUD + TipTap integration (most complex CMS piece) |
| 3.5 (Image Gallery) | `deep` | — | Upload + gallery + file management |
| 3.6 (Projects CRUD) | `unspecified-high` | — | Standard CRUD (pattern-matches 3.4) |
| 3.7 (Services CRUD) | `unspecified-high` | — | CRUD + reorder |
| 3.8 (SEO) | `unspecified-high` | — | SEO settings form + preview |
| 3.9 (Contact Info) | `unspecified-high` | — | Contact info form |
| 3.10 (Messages) | `unspecified-high` | — | Message inbox |

## Phase 4 — Integration
| Unit | Category | Load Skills | Description |
|------|----------|-------------|-------------|
| 4.1 (updateTag) | `deep` | — | Add updateTag calls to admin actions + verify public cache |
| 4.2 (DOMPurify) | `quick` | — | Create sanitize.ts + integrate in sections |

## Phase 5 — Verify
| Unit | Category | Load Skills | Description |
|------|----------|-------------|-------------|
| 5.1 (Tests) | — | `playwright`, `git-master` | Run tests, fix failures |
| 5.2 (Responsive) | — | `playwright` | Check all 9 breakpoints |
| 5.3 (Gates) | — | `review-work` | Post-implementation verification |

---

# Shared States Strategy (all components)

Every data-driven component must handle these states:

| State | Implementation | Example |
|-------|---------------|---------|
| **Loading** | Server Component = no loading state needed (RSC streams); client components (carousel, form): React Suspense boundary with skeleton | Carousel shows 3 skeleton cards while projects load |
| **Empty** | Conditional render: "No [items] yet" with fallback content | "No projects to display yet" centered in section |
| **Error** | Top-level `error.tsx` for admin; section-level fallback for public (graceful degradation — hide section or show static fallback) | Hero: hardcoded fallback text if DB query fails |
| **Success** | Normal render | All sections show data |
| **Edge case (single item)** | Carousel nav hidden if <2 items; grid still works | Project carousel with 1 project: no arrows, no dots |
| **Edge case (overflow)** | CSS word-break, text-overflow ellipsis on long titles | Long section or company names truncated with "..." |
| **Edge case (image missing)** | Show placeholder gradient instead of broken image | Service card icon fallback: colored background with SVG initial |

# Known Limitations (documented for future)
- No password reset flow (admin created via seed script only)
- No rate limiting on contact form
- Last-write-wins on concurrent admin edits
- Local image storage: will not persist on serverless deployment (Vercel)
- No audit log for admin actions
- No email notification for new contact messages

# Dependencies Between Delegations

## Sequential gates (MUST wait):
1. Phase 1.2 (Schema + Seed) → Phase 1.8 (Query layer) → ALL Phase 2 components
2. Phase 1.5 (Deps) → Phase 1.7 (ShadCN)
3. Phase 2.1 (Layout shell) → Phase 2.2–2.10 (Section components)
4. Phase 3.1 (Auth) → Phase 3.3–3.10 (Admin pages)
5. Phase 3.2 (Admin Layout) → Phase 3.3–3.10

## Can run in parallel:
- Phase 1.3 (CSS Tokens) + 1.4 (Fonts) + 1.5 (Deps) + 1.6 (Test Infra) + 1.7 (ShadCN) — all independent of each other (but deps must be installed before ShadCN)
- Phase 2.2–2.10 (all public sections) — can fan out simultaneously after 2.1 is done
- Phase 3.3–3.10 (all admin pages) — can fan out simultaneously after 3.1 + 3.2 are done
- Phase 2.10b (API route) — independent, can run anytime during Phase 2
- Phase 4.2 (DOMPurify) — independent, can run anytime after Phase 1

## Context handoff strategy:
- Each `deep` / `unspecified-high` agent receives: the plan file path, the decision log from `.omo/drafts/admin-cms-implementation.md`, and the existing codebase patterns (link to `app/lib/prisma.ts`, existing component patterns)
- Use `task(task_id="ses_...")` to continue the same agent for follow-up fixes rather than starting fresh
- For CRUD pages (3.4, 3.6–3.10), pass the same implementation pattern reference file so all agents produce consistent code
