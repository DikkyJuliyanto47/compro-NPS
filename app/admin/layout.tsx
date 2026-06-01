// Root admin layout — simple wrapper, no auth (avoids redirect loop on /admin/login)
// Auth checks happen in middleware.ts and (dashboard)/layout.tsx
export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
