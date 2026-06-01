import { auth } from '@/auth'
import { prisma } from '@/app/lib/prisma'
import { redirect } from 'next/navigation'
import { ServicesClient } from './services-client'

export const dynamic = 'force-dynamic'

export default async function ServicesPage() {
  const session = await auth()
  if (!session?.user) redirect('/admin/login')

  const services = await prisma.service.findMany({
    orderBy: { displayOrder: 'asc' },
  })

  return (
    <div className="admin-content">
      <div className="admin-page-header">
        <div>
          <h1>Services</h1>
          <p className="admin-page-subtitle">Manage your services</p>
        </div>
      </div>
      <ServicesClient services={services} />
    </div>
  )
}
