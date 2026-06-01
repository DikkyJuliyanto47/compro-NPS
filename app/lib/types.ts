// ============================================================
// TypeScript interfaces matching Prisma schema exactly
// These are plain types for use in the public site layer.
// They mirror the scalar fields of each Prisma model.
// ============================================================

// ── Enums ─────────────────────────────────────────────────────

export type Role = 'SUPERADMIN' | 'ADMIN' | 'EDITOR'

export type ContentStatus = 'DRAFT' | 'PUBLISHED'

// ── Model Types ───────────────────────────────────────────────

export interface User {
  id: string
  email: string
  name: string | null
  password: string
  role: Role
  createdAt: Date
  updatedAt: Date
}

export interface ContentSection {
  id: string
  title: string
  slug: string
  description: string
  featuredImage: string | null
  status: ContentStatus
  createdAt: Date
  updatedAt: Date
}

export interface GalleryImage {
  id: string
  imageUrl: string
  title: string | null
  description: string | null
  altText: string | null
  createdAt: Date
  updatedAt: Date
}

export interface Project {
  id: string
  projectName: string
  description: string
  clientName: string | null
  projectCategory: string | null
  imageUrl: string | null
  completionYear: number | null
  status: ContentStatus
  createdAt: Date
  updatedAt: Date
}

export interface Service {
  id: string
  serviceName: string
  description: string
  icon: string | null
  displayOrder: number
  createdAt: Date
  updatedAt: Date
}

export interface Client {
  id: string
  name: string
  logoUrl: string | null
  displayOrder: number
  createdAt: Date
  updatedAt: Date
}

export interface SeoSetting {
  id: string
  pageSlug: string
  metaTitle: string | null
  metaDescription: string | null
  keywords: string | null
  ogImage: string | null
  canonicalUrl: string | null
  updatedAt: Date
}

export interface SiteSetting {
  key: string
  value: string
}

export interface ContactMessage {
  id: string
  name: string
  email: string
  company: string | null
  subject: string | null
  message: string
  read: boolean
  createdAt: Date
}

// ── Helper Types ──────────────────────────────────────────────

/** Key-value record from the SiteSetting table (e.g. for contact info, config values). */
export type SiteSettings = Record<string, string>

/** A single navigation link for the public site header/footer. */
export interface NavLink {
  label: string
  href: string
}

/** Aggregated payload returned by getPublicSiteData() for the public homepage. */
export interface PublicSiteData {
  hero: ContentSection | null
  about: ContentSection | null
  advantages: ContentSection | null
  process: ContentSection | null
  services: Service[]
  projects: Project[]
  clients: Client[]
  settings: SiteSettings
  navigation: NavLink[]
  seo: SeoSetting | null
}
