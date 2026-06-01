import { describe, it, expect } from 'vitest'
import { PrismaClient } from '@/generated/prisma/client'

describe('Prisma client', () => {
  it('can be imported', () => {
    expect(PrismaClient).toBeDefined()
  })
})
