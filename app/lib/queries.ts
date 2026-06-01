// ============================================================
// Central data fetching layer for the public website.
// Page-level ISR (`revalidate = 900`) handles caching.
// Admin mutations use `revalidatePath('/')` for invalidation.
// ============================================================

import { prisma } from '@/app/lib/prisma'
import type {
  ContentSection,
  Service,
  Project,
  Client,
  SiteSettings,
  NavLink,
  SeoSetting,
  PublicSiteData,
} from '@/app/lib/types'

// ── Content Sections ─────────────────────────────────────────

export async function getContentSection(slug: string): Promise<ContentSection | null> {
  const section = await prisma.contentSection.findUnique({ where: { slug } })
  return section as ContentSection | null
}

export async function getAllContentSections(): Promise<ContentSection[]> {
  const sections = await prisma.contentSection.findMany()
  return sections as ContentSection[]
}

export async function getPublishedSections(): Promise<ContentSection[]> {
  const sections = await prisma.contentSection.findMany({
    where: { status: 'PUBLISHED' },
  })
  return sections as ContentSection[]
}

// ── Services ─────────────────────────────────────────────────

export async function getAllServices(): Promise<Service[]> {
  const services = await prisma.service.findMany({
    orderBy: { displayOrder: 'asc' },
  })
  return services as Service[]
}

// ── Projects ─────────────────────────────────────────────────

export async function getPublishedProjects(): Promise<Project[]> {
  const projects = await prisma.project.findMany({
    where: { status: 'PUBLISHED' },
    orderBy: { completionYear: 'desc' },
  })
  return projects as Project[]
}

// ── Clients ──────────────────────────────────────────────────

export async function getAllClients(): Promise<Client[]> {
  const clients = await prisma.client.findMany({
    orderBy: { displayOrder: 'asc' },
  })
  return clients as Client[]
}

// ── Site Settings ────────────────────────────────────────────

export async function getSiteSettings(): Promise<SiteSettings> {
  const rows = await prisma.siteSetting.findMany()
  const settings: SiteSettings = {}
  for (const row of rows) {
    settings[row.key] = row.value
  }
  return settings
}

export async function getSetting(key: string): Promise<string | null> {
  const row = await prisma.siteSetting.findUnique({ where: { key } })
  return row?.value ?? null
}

// ── SEO Settings ─────────────────────────────────────────────

export async function getSeoSetting(pageSlug: string): Promise<SeoSetting | null> {
  const seo = await prisma.seoSetting.findUnique({ where: { pageSlug } })
  return seo as SeoSetting | null
}

// ── Stats (aggregated from SiteSettings) ─────────────────────

export async function getStats(): Promise<{
  yearsExperience: number
  projectsDelivered: number
  engineersCount: number
  certifications: number
}> {
  const [yearsRaw, projectsRaw, engineersRaw, certsRaw] = await Promise.all([
    prisma.siteSetting.findUnique({ where: { key: 'years_experience' } }),
    prisma.siteSetting.findUnique({ where: { key: 'projects_delivered' } }),
    prisma.siteSetting.findUnique({ where: { key: 'engineers_count' } }),
    prisma.siteSetting.findUnique({ where: { key: 'certifications' } }),
  ])

  return {
    yearsExperience: Number(yearsRaw?.value ?? 15),
    projectsDelivered: Number(projectsRaw?.value ?? 350),
    engineersCount: Number(engineersRaw?.value ?? 80),
    certifications: Number(certsRaw?.value ?? 12),
  }
}

// ── Navigation Links ─────────────────────────────────────────

export async function getNavigationLinks(): Promise<NavLink[]> {
  const raw = await prisma.siteSetting.findUnique({
    where: { key: 'navigation_links' },
  })

  if (!raw?.value) return []

  try {
    const parsed = JSON.parse(raw.value)
    if (!Array.isArray(parsed)) return []
    return parsed as NavLink[]
  } catch {
    return []
  }
}

// ── Aggregated Public Site Data ──────────────────────────────

export async function getPublicSiteData(): Promise<PublicSiteData> {
  const [
    heroSection,
    aboutSection,
    advantagesSection,
    processSection,
    services,
    projects,
    clients,
    settingsRows,
    navigationLinks,
    seoHome,
  ] = await Promise.all([
    prisma.contentSection.findUnique({ where: { slug: 'hero' } }),
    prisma.contentSection.findUnique({ where: { slug: 'about' } }),
    prisma.contentSection.findUnique({ where: { slug: 'advantages' } }),
    prisma.contentSection.findUnique({ where: { slug: 'process' } }),
    prisma.service.findMany({ orderBy: { displayOrder: 'asc' } }),
    prisma.project.findMany({
      where: { status: 'PUBLISHED' },
      orderBy: { completionYear: 'desc' },
    }),
    prisma.client.findMany({ orderBy: { displayOrder: 'asc' } }),
    prisma.siteSetting.findMany(),
    (async () => {
      const raw = await prisma.siteSetting.findUnique({
        where: { key: 'navigation_links' },
      })
      if (!raw?.value) return [] as NavLink[]
      try {
        const parsed = JSON.parse(raw.value)
        return Array.isArray(parsed) ? (parsed as NavLink[]) : []
      } catch {
        return [] as NavLink[]
      }
    })(),
    prisma.seoSetting.findUnique({ where: { pageSlug: 'home' } }),
  ])

  const settings: SiteSettings = {}
  for (const row of settingsRows) {
    settings[row.key] = row.value
  }

  return {
    hero: heroSection as ContentSection | null,
    about: aboutSection as ContentSection | null,
    advantages: advantagesSection as ContentSection | null,
    process: processSection as ContentSection | null,
    services: services as Service[],
    projects: projects as Project[],
    clients: clients as Client[],
    settings,
    navigation: navigationLinks,
    seo: seoHome as SeoSetting | null,
  }
}
