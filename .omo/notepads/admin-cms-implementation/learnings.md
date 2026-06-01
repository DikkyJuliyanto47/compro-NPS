# Next.js 16 Breaking Changes & API Reference

> Source: `node_modules/next/dist/docs/01-app/02-guides/upgrading/version-16.md`
> Project uses: Next.js 16.2.6, React 19.2
> Date: 2026-05-31

---

## 1. MIDDLEWARE → PROXY (Breaking Change)

**`middleware.ts/js` is deprecated.** Renamed to `proxy.ts/js` with renamed export.

### Migration
```bash
# Rename file
mv middleware.ts proxy.ts

# Rename export function
export function proxy(request: NextRequest) { ... }
# or: export default function proxy(request: NextRequest) { ... }
```

### Key differences from middleware:
- **Runtime**: Proxy always uses **Node.js runtime**, not Edge. Edge runtime is NOT supported in proxy. If you need Edge, keep using `middleware` (legacy, will be removed in a future minor release).
- **Config flags renamed**:
  - `skipMiddlewareUrlNormalize` → `skipProxyUrlNormalize`
  - `matcher` config works the same way

### Auth Route Protection Pattern (NextAuth / custom auth)
```ts
// proxy.ts - optimistic auth checks only (cookie-based, no DB calls)
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { decrypt } from '@/lib/session'
import { cookies } from 'next/headers'

const protectedRoutes = ['/admin', '/dashboard']
const publicRoutes = ['/login', '/signup', '/']

export async function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname
  const isProtectedRoute = protectedRoutes.some(route => path.startsWith(route))
  const isPublicRoute = publicRoutes.includes(path)

  const cookie = (await cookies()).get('session')?.value
  const session = await decrypt(cookie)

  if (isProtectedRoute && !session?.userId) {
    return NextResponse.redirect(new URL('/login', request.nextUrl))
  }
  if (isPublicRoute && session?.userId) {
    return NextResponse.redirect(new URL('/dashboard', request.nextUrl))
  }
  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|.*\.png$).*)'],
}
```

> **IMPORTANT**: Proxy should only do optimistic (cookie-level) checks. Always add secure auth checks in Server Actions, Route Handlers, and Data Access Layer (DAL). Do NOT make DB calls in proxy.

---

## 2. CACHING APIs (Stabilized + New)

### `cacheTag` / `cacheLife` — NOW STABLE (no `unstable_` prefix)

```ts
// Old (v15)
import { unstable_cacheTag as cacheTag, unstable_cacheLife as cacheLife } from 'next/cache'

// New (v16)
import { cacheTag, cacheLife } from 'next/cache'
```

### `revalidateTag` — BREAKING CHANGE
**Now requires a second argument** specifying a `cacheLife` profile:
```ts
// Old (v15) — deprecated, will cause TS error
revalidateTag('posts')

// New (v16) — must specify cacheLife profile
revalidateTag('posts', 'max')
```

### `updateTag` — NEW API (Server Actions only)
Provides **read-your-writes** semantics: user sees changes immediately after mutation.
```ts
import { updateTag } from 'next/cache'

export async function updateUserProfile(userId: string) {
  await db.users.update(...)
  updateTag(`user-${userId}`) // immediate cache refresh
}
```

Use cases: forms, user settings, CMS CRUD — anywhere users expect instant feedback.

### When to use `revalidateTag` vs `updateTag`:
| API | Behavior | Use for |
|-----|----------|---------|
| `revalidateTag(tag, profile)` | Stale-while-revalidate → users see stale data while fresh loads | Blog posts, product catalogs, docs |
| `updateTag(tag)` | Immediate expiration + refresh in same request | CMS CRUD, user settings, forms |
| `refresh()` (new) | Refresh client router from Server Action | UI state after mutation (e.g., notification count) |

### `refresh()` — NEW API
```ts
import { refresh } from 'next/cache'

export async function markNotificationAsRead(id: string) {
  await db.notifications.markAsRead(id)
  refresh() // refreshes client router
}
```

### `use cache` directive (Cache Components)
Requires `cacheComponents: true` in `next.config.ts`. Optional feature — not needed for basic CMS.

---

## 3. SERVER ACTIONS — No Breaking Changes

Server Actions API is unchanged from v15:
- `'use server'` directive
- `useActionState` from React (previously `useFormState`)
- `useFormStatus` from `react-dom`
- `bind()` for passing additional arguments
- Always validate auth inside each Server Action (proxy-level check is insufficient)

```ts
'use server'
import { verifySession } from '@/lib/dal'

export async function cmsAction(formData: FormData) {
  const session = await verifySession() // must verify in every action
  // ... CRUD logic
}
```

---

## 4. ASYNC REQUEST APIs (Breaking Change)

**Synchronous access to `cookies()`, `headers()`, `draftMode()`, `params`, `searchParams` is FULLY REMOVED.**

```ts
// WRONG (v15 compat removed):
const cookieStore = cookies()  // no longer works

// CORRECT (v16 only):
const cookieStore = await cookies()
```

Affects: `cookies()`, `headers()`, `draftMode()`, `params` (in layout/page/route), `searchParams` (in page).

### Type helpers for async params
```ts
// Use typegen: npx next typegen
// Generates PageProps, LayoutProps, RouteContext types
export default async function Page(props: PageProps<'/blog/[slug]'>) {
  const { slug } = await props.params
  const query = await props.searchParams
}
```

---

## 5. `next/image` Changes (Breaking)

| Change | Old Default | New Default | Action Needed |
|--------|-------------|-------------|---------------|
| Local images with query strings | Allowed | Requires `images.localPatterns.search` config | Add config if using querystring images |
| `minimumCacheTTL` | 60s | 14400s (4h) | Set to 60 if you need frequent revalidation |
| `imageSizes` | includes `16` | removed `16` | Add back if you serve 16px images |
| `qualities` | any quality | `[75]` only | Configure if using custom quality props |
| Local IP optimization | Allowed | Blocked by default | Set `dangerouslyAllowLocalIP: true` for private networks |
| `maximumRedirects` | unlimited | 3 | Configure if you need more redirects |
| `next/legacy/image` | — | DEPRECATED | Migrate to `next/image` |
| `images.domains` | — | DEPRECATED | Use `images.remotePatterns` instead |

---

## 6. FONT SYSTEM — NO BREAKING CHANGES

`next/font` API is unchanged from v13.2+. The existing patterns work:

```ts
// Google Fonts (variable font — no weight needed)
import { Montserrat, Inter } from 'next/font/google'

const montserrat = Montserrat({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-montserrat',
})

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
})

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${montserrat.variable} ${inter.variable}`}>
      <body>{children}</body>
    </html>
  )
}
```

### Tailwind v4 integration:
```css
@import 'tailwindcss';

@theme inline {
  --font-sans: var(--font-inter);
  --font-heading: var(--font-montserrat);
}
```

---

## 7. OTHER CHANGES RELEVANT TO THIS PROJECT

### Parallel Routes — `default.js` REQUIRED
All parallel route slots (`@modal`, `@sidebar`, etc.) MUST have a `default.js` file or build fails.

```tsx
// app/@modal/default.tsx
export default function Default() {
  return null
}
```

### Turbopack by Default
- `next dev` and `next build` use Turbopack automatically
- Remove `--turbopack` flags from package.json
- Webpack configs cause build failures unless you opt out with `--webpack`

### ESLint Flat Config
- `@next/eslint-plugin-next` defaults to flat config format
- `next lint` command REMOVED — use ESLint CLI directly
- `next build` no longer runs linting

### React Compiler (optional)
Stable, configurable via `reactCompiler: true` in `next.config.ts` (not enabled by default).

### Concurrent `dev` and `build`
Output directory changes:
- `next dev` → `.next/dev`
- `next build` → `.next` (unchanged)

### `serverRuntimeConfig` / `publicRuntimeConfig` REMOVED
Use environment variables (`NEXT_PUBLIC_` for client) or `connection()` + `process.env` for runtime values.

### `experimental.dynamicIO` → `cacheComponents`
```ts
// Old
experimental: { dynamicIO: true }

// New
c
