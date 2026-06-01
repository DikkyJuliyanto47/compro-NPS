import { auth } from '@/auth'
import { prisma } from '@/app/lib/prisma'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { Suspense } from 'react'

export const dynamic = 'force-dynamic'

// ── Server Action ──

async function saveContactInfo(formData: FormData) {
  'use server'

  const session = await auth()
  if (!session?.user || session.user.role === 'EDITOR') {
    throw new Error('Unauthorized')
  }

  const fields = [
    'company_name',
    'company_description',
    'address',
    'phone',
    'email',
    'whatsapp',
    'google_maps_link',
  ] as const

  await Promise.all(
    fields.map(async (key) => {
      const value = (formData.get(key) as string) ?? ''
      await prisma.siteSetting.upsert({
        where: { key },
        update: { value },
        create: { key, value },
      })
    }),
  )

  revalidatePath('/')
  redirect('/admin/contact?saved=1')
}

// ── Access Denied (EDITOR role) ──

function AccessDenied() {
  return (
    <div className="admin-content">
      <div className="admin-page-header">
        <div>
          <h1>Contact Information</h1>
          <p className="admin-page-subtitle">Manage company contact details</p>
        </div>
      </div>
      <div className="admin-empty-state">
        <p>You don&apos;t have access to contact information settings.</p>
      </div>
    </div>
  )
}

// ── Loading Skeleton ──

function FormSkeleton() {
  return (
    <div
      style={{
        background: '#fff',
        borderRadius: 12,
        boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
        padding: 32,
        marginTop: 24,
      }}
    >
      {[1, 2, 3, 4, 5, 6, 7].map((i) => (
        <div key={i} style={{ marginBottom: 24 }}>
          <div
            style={{
              width: '30%',
              height: 14,
              background: '#e2e8f0',
              borderRadius: 4,
              marginBottom: 8,
            }}
          />
          <div
            style={{
              width: '100%',
              height: i === 2 || i === 3 ? 80 : 40,
              background: '#e2e8f0',
              borderRadius: 8,
            }}
          />
        </div>
      ))}
    </div>
  )
}

// ── Form ──

async function ContactForm({ saved }: { saved: boolean }) {
  let settings: Array<{ key: string; value: string }>

  try {
    settings = await prisma.siteSetting.findMany({
      where: {
        key: {
          in: [
            'company_name',
            'company_description',
            'address',
            'phone',
            'email',
            'whatsapp',
            'google_maps_link',
          ],
        },
      },
    })
  } catch {
    return (
      <div className="admin-empty-state" style={{ marginTop: 24 }}>
        <p>Failed to load contact settings. Please try again.</p>
      </div>
    )
  }

  const getValue = (key: string): string =>
    settings.find((s) => s.key === key)?.value ?? ''

  return (
    <form action={saveContactInfo}>
      {saved && (
        <div
          style={{
            background: '#f0fdf4',
            border: '1px solid #86efac',
            borderRadius: 8,
            padding: '12px 16px',
            marginBottom: 20,
            color: '#166534',
            fontSize: 14,
            fontWeight: 500,
          }}
        >
          Contact information saved successfully.
        </div>
      )}

      <div
        style={{
          background: '#fff',
          borderRadius: 12,
          boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
          padding: 32,
        }}
      >
        <div className="admin-login-field">
          <label htmlFor="company_name">Company Name</label>
          <input
            id="company_name"
            name="company_name"
            type="text"
            defaultValue={getValue('company_name')}
            placeholder="Your company name"
          />
        </div>

        <div className="admin-login-field" style={{ marginTop: 20 }}>
          <label htmlFor="company_description">Company Description</label>
          <textarea
            id="company_description"
            name="company_description"
            defaultValue={getValue('company_description')}
            placeholder="Brief description of your company"
            rows={4}
            style={{
              width: '100%',
              padding: '10px 14px',
              border: '1px solid #e2e8f0',
              borderRadius: 8,
              fontSize: 14,
              fontFamily: 'inherit',
              color: '#1e293b',
              outline: 'none',
              resize: 'vertical',
              boxSizing: 'border-box',
            }}
          />
        </div>

        <div className="admin-login-field" style={{ marginTop: 20 }}>
          <label htmlFor="address">Address</label>
          <textarea
            id="address"
            name="address"
            defaultValue={getValue('address')}
            placeholder="Full physical address"
            rows={3}
            style={{
              width: '100%',
              padding: '10px 14px',
              border: '1px solid #e2e8f0',
              borderRadius: 8,
              fontSize: 14,
              fontFamily: 'inherit',
              color: '#1e293b',
              outline: 'none',
              resize: 'vertical',
              boxSizing: 'border-box',
            }}
          />
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 20,
            marginTop: 20,
          }}
        >
          <div className="admin-login-field">
            <label htmlFor="phone">Phone</label>
            <input
              id="phone"
              name="phone"
              type="tel"
              defaultValue={getValue('phone')}
              placeholder="+1 (555) 123-4567"
            />
          </div>
          <div className="admin-login-field">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              name="email"
              type="email"
              defaultValue={getValue('email')}
              placeholder="contact@example.com"
            />
          </div>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 20,
            marginTop: 20,
          }}
        >
          <div className="admin-login-field">
            <label htmlFor="whatsapp">WhatsApp</label>
            <input
              id="whatsapp"
              name="whatsapp"
              type="tel"
              defaultValue={getValue('whatsapp')}
              placeholder="+1 (555) 123-4567"
            />
          </div>
          <div className="admin-login-field">
            <label htmlFor="google_maps_link">Google Maps Link</label>
            <input
              id="google_maps_link"
              name="google_maps_link"
              type="url"
              defaultValue={getValue('google_maps_link')}
              placeholder="https://maps.google.com/..."
            />
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            gap: 8,
            justifyContent: 'flex-end',
            marginTop: 28,
            paddingTop: 24,
            borderTop: '1px solid #e2e8f0',
          }}
        >
          <button
            type="submit"
            style={{
              padding: '10px 24px',
              background: '#00A651',
              color: '#fff',
              border: 'none',
              borderRadius: 8,
              fontSize: 14,
              fontWeight: 500,
              cursor: 'pointer',
            }}
          >
            Save Contact Information
          </button>
        </div>
      </div>
    </form>
  )
}

// ── Main Page ──

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const session = await auth()

  if (!session?.user) {
    redirect('/admin/login')
  }

  if (session.user.role === 'EDITOR') {
    return <AccessDenied />
  }

  const sp = await searchParams
  const saved = sp.saved === '1'

  return (
    <div className="admin-content">
      <div className="admin-page-header">
        <div>
          <h1>Contact Information</h1>
          <p className="admin-page-subtitle">
            Manage company contact details displayed on the public site
          </p>
        </div>
      </div>

      <Suspense fallback={<FormSkeleton />}>
        <ContactForm saved={saved} />
      </Suspense>
    </div>
  )
}
