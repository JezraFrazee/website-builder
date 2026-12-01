import { randomUUID } from 'node:crypto'
import { getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { POST as restPOST } from '@/app/(payload)/api/[...slug]/route'
import config from '@/payload.config'
import type { Tenant, User } from '@/payload-types'

const MCP_URL = 'http://localhost:3000/api/mcp'

const mcpRequest = async (body: Record<string, unknown>, apiKey: string): Promise<Response> =>
  restPOST(
    new Request(MCP_URL, {
      body: JSON.stringify(body),
      headers: {
        Accept: 'application/json, text/event-stream',
        Authorization: `users API-Key ${apiKey}`,
        'Content-Type': 'application/json',
      },
      method: 'POST',
    }),
    { params: Promise.resolve({ slug: ['mcp'] }) },
  )

describe('Multi-tenant plugin & Tenants collection', () => {
  let payload: Payload
  const createdTenantIds: string[] = []
  const createdUserIds: string[] = []

  let superAdmin: User
  let tenantAUser: User
  let tenantBUser: User
  let unassignedUser: User
  let tenantA: Tenant
  let tenantB: Tenant

  const superAdminApiKey = randomUUID()
  const tenantAUserApiKey = randomUUID()

  beforeAll(async () => {
    payload = await getPayload({ config: await config })

    superAdmin = await payload.create({
      collection: 'users',
      data: {
        apiKey: superAdminApiKey,
        email: `super-admin-${randomUUID()}@example.com`,
        password: 'test-password-123',
        roles: ['super-admin'],
      },
      overrideAccess: true,
    })
    createdUserIds.push(superAdmin.id)

    const alphaSuffix = randomUUID().slice(0, 6)
    tenantA = await payload.create({
      collection: 'tenants',
      data: {
        domain: `Alpha-${alphaSuffix}.EXAMPLE.COM `,
        domains: [{ domain: `WWW.Alpha-${alphaSuffix}.Example.com` }],
        name: `Alpha Site ${alphaSuffix}`,
        slug: `alpha-site-${alphaSuffix}`,
      },
      overrideAccess: false,
      user: superAdmin,
    })
    createdTenantIds.push(tenantA.id)

    const betaSuffix = randomUUID().slice(0, 6)
    tenantB = await payload.create({
      collection: 'tenants',
      data: {
        domain: `beta-${betaSuffix}.example.com`,
        name: `Beta Site ${betaSuffix}`,
        slug: `beta-site-${betaSuffix}`,
      },
      overrideAccess: false,
      user: superAdmin,
    })
    createdTenantIds.push(tenantB.id)

    tenantAUser = await payload.create({
      collection: 'users',
      data: {
        apiKey: tenantAUserApiKey,
        email: `tenant-a-${randomUUID()}@example.com`,
        password: 'test-password-123',
        roles: ['user'],
        tenants: [{ roles: ['tenant-admin'], tenant: tenantA.id }],
      },
      overrideAccess: false,
      user: superAdmin,
    })
    createdUserIds.push(tenantAUser.id)

    tenantBUser = await payload.create({
      collection: 'users',
      data: {
        email: `tenant-b-${randomUUID()}@example.com`,
        password: 'test-password-123',
        roles: ['user'],
        tenants: [{ roles: ['tenant-viewer'], tenant: tenantB.id }],
      },
      overrideAccess: false,
      user: superAdmin,
    })
    createdUserIds.push(tenantBUser.id)

    unassignedUser = await payload.create({
      collection: 'users',
      data: {
        email: `unassigned-${randomUUID()}@example.com`,
        password: 'test-password-123',
      },
      overrideAccess: false,
      user: superAdmin,
    })
    createdUserIds.push(unassignedUser.id)
  })

  afterAll(async () => {
    for (const id of createdTenantIds) {
      await payload
        .delete({
          collection: 'tenants',
          id,
          overrideAccess: true,
        })
        .catch(() => {})
    }

    for (const id of createdUserIds) {
      await payload
        .delete({
          collection: 'users',
          id,
          overrideAccess: true,
        })
        .catch(() => {})
    }
  })

  it('supports super-admin CRUD on tenants with auto-slug and normalized domains', async () => {
    expect(tenantA.slug).toBeTruthy()
    expect(tenantA.domain).toBe(tenantA.domain?.toLowerCase().trim())
    expect(tenantA.domains?.[0]?.domain).toBe(tenantA.domains?.[0]?.domain.toLowerCase().trim())

    const suffix = randomUUID().slice(0, 8)
    const noDomainOne = await payload.create({
      collection: 'tenants',
      data: {
        domain: '   ',
        name: `No Domain One ${suffix}`,
        slug: '',
      },
      overrideAccess: false,
      user: superAdmin,
    })
    createdTenantIds.push(noDomainOne.id)

    expect(noDomainOne.slug).toBe(`no-domain-one-${suffix}`)

    const noDomainTwo = await payload.create({
      collection: 'tenants',
      data: {
        domain: '',
        name: `No Domain Two ${suffix}`,
        slug: `no-domain-two-${suffix}`,
      },
      overrideAccess: false,
      user: superAdmin,
    })
    createdTenantIds.push(noDomainTwo.id)

    expect(noDomainOne.domain).toBeNull()
    expect(noDomainTwo.domain).toBeNull()

    const updated = await payload.update({
      collection: 'tenants',
      data: {
        domain: `updated-${suffix}.example.com`,
      },
      id: noDomainOne.id,
      overrideAccess: false,
      user: superAdmin,
    })
    expect(updated.domain).toBe(`updated-${suffix}.example.com`)

    await expect(
      payload.update({
        collection: 'tenants',
        data: {
          domain: `UPDATED-${suffix}.example.com `,
        },
        id: noDomainTwo.id,
        overrideAccess: false,
        user: superAdmin,
      }),
    ).rejects.toThrow()

    await payload.delete({
      collection: 'tenants',
      id: noDomainOne.id,
      overrideAccess: false,
      user: superAdmin,
    })
    await payload.delete({
      collection: 'tenants',
      id: noDomainTwo.id,
      overrideAccess: false,
      user: superAdmin,
    })
  })

  it('defaults subsequent users without explicit roles to regular user', () => {
    expect(unassignedUser.roles).toEqual(['user'])
  })

  it('enforces tenant isolation on tenants and users collections', async () => {
    const superAdminTenants = await payload.find({
      collection: 'tenants',
      overrideAccess: false,
      user: superAdmin,
      where: {
        id: { in: [tenantA.id, tenantB.id] },
      },
    })
    expect(superAdminTenants.docs.map((t) => t.id).sort()).toEqual(
      [tenantA.id, tenantB.id].sort(),
    )

    const tenantAVisibleTenants = await payload.find({
      collection: 'tenants',
      overrideAccess: false,
      user: tenantAUser,
    })
    expect(tenantAVisibleTenants.docs.map((t) => t.id)).toEqual([tenantA.id])

    await expect(
      payload.find({
        collection: 'tenants',
        overrideAccess: false,
        user: unassignedUser,
      }),
    ).rejects.toThrow()

    await expect(
      payload.create({
        collection: 'tenants',
        data: { name: 'Forbidden Tenant', slug: 'forbidden-tenant' },
        overrideAccess: false,
        user: tenantAUser,
      }),
    ).rejects.toThrow()

    await expect(
      payload.update({
        collection: 'tenants',
        data: { name: 'Mutated' },
        id: tenantA.id,
        overrideAccess: false,
        user: tenantAUser,
      }),
    ).rejects.toThrow()

    await expect(
      payload.delete({
        collection: 'tenants',
        id: tenantA.id,
        overrideAccess: false,
        user: tenantAUser,
      }),
    ).rejects.toThrow()

    const tenantAVisibleUsers = await payload.find({
      collection: 'users',
      overrideAccess: false,
      user: tenantAUser,
      where: {
        id: { in: [tenantAUser.id, tenantBUser.id] },
      },
    })
    expect(tenantAVisibleUsers.docs.map((u) => u.id)).toEqual([tenantAUser.id])

    const unassignedVisibleUsers = await payload.find({
      collection: 'users',
      overrideAccess: false,
      user: unassignedUser,
      where: {
        id: { in: [unassignedUser.id, tenantAUser.id] },
      },
    })
    expect(unassignedVisibleUsers.docs.map((u) => u.id)).toEqual([unassignedUser.id])
  })

  it('prevents regular users from escalating roles or tenant assignments', async () => {
    const updatedSelf = await payload.update({
      collection: 'users',
      data: {
        roles: ['super-admin'],
        tenants: [
          { roles: ['tenant-admin'], tenant: tenantA.id },
          { roles: ['tenant-admin'], tenant: tenantB.id },
        ],
      },
      id: tenantAUser.id,
      overrideAccess: false,
      user: tenantAUser,
    })

    expect(updatedSelf.roles).toEqual(['user'])
    expect(
      updatedSelf.tenants?.map((row) => (typeof row.tenant === 'string' ? row.tenant : row.tenant.id)),
    ).toEqual([
      tenantA.id,
    ])
  })

  it('cleans up user tenant assignments when a tenant is deleted', async () => {
    const tempSuffix = randomUUID().slice(0, 6)
    const tempTenant = await payload.create({
      collection: 'tenants',
      data: {
        name: `Temp Tenant ${tempSuffix}`,
        slug: `temp-tenant-${tempSuffix}`,
      },
      overrideAccess: false,
      user: superAdmin,
    })
    createdTenantIds.push(tempTenant.id)

    const tempUser = await payload.create({
      collection: 'users',
      data: {
        email: `temp-cleanup-${randomUUID()}@example.com`,
        password: 'test-password-123',
        roles: ['user'],
        tenants: [{ roles: ['tenant-editor'], tenant: tempTenant.id }],
      },
      overrideAccess: false,
      user: superAdmin,
    })
    createdUserIds.push(tempUser.id)

    await payload.delete({
      collection: 'tenants',
      id: tempTenant.id,
      overrideAccess: false,
      user: superAdmin,
    })

    const refreshedUser = await payload.findByID({
      collection: 'users',
      id: tempUser.id,
      overrideAccess: true,
    })
    expect(refreshedUser.tenants ?? []).toHaveLength(0)
  })

  it('exposes tenants through MCP while respecting super-admin and tenant-scoped API keys', async () => {
    const infoRes = await mcpRequest(
      {
        id: 1,
        jsonrpc: '2.0',
        method: 'tools/call',
        params: { arguments: {}, name: 'getConfigInfo' },
      },
      superAdminApiKey,
    )
    const infoJson = await infoRes.json()
    const infoText: string = infoJson.result?.content?.[0]?.text ?? ''
    expect(infoText).toContain('tenants')

    const scopedFindRes = await mcpRequest(
      {
        id: 2,
        jsonrpc: '2.0',
        method: 'tools/call',
        params: {
          arguments: {
            slug: 'tenants',
          },
          name: 'findDocuments',
        },
      },
      tenantAUserApiKey,
    )
    const scopedFindJson = await scopedFindRes.json()
    expect(scopedFindJson.result?.isError).not.toBe(true)
    const scopedText: string = scopedFindJson.result?.content?.[0]?.text ?? ''
    expect(scopedText).toContain(tenantA.name)
    expect(scopedText).not.toContain(tenantB.name)

    const scopedCreateRes = await mcpRequest(
      {
        id: 3,
        jsonrpc: '2.0',
        method: 'tools/call',
        params: {
          arguments: {
            documents: [{ data: { name: 'Unauthorized MCP Tenant' } }],
            slug: 'tenants',
          },
          name: 'createDocuments',
        },
      },
      tenantAUserApiKey,
    )
    const scopedCreateJson = await scopedCreateRes.json()
    expect(scopedCreateJson.result?.isError).toBe(true)

    const mcpSuffix = randomUUID().slice(0, 6)
    const mcpTenantName = `MCP Tenant ${mcpSuffix}`
    const mcpTenantSlug = `mcp-tenant-${mcpSuffix}`
    const superCreateRes = await mcpRequest(
      {
        id: 4,
        jsonrpc: '2.0',
        method: 'tools/call',
        params: {
          arguments: {
            documents: [{ data: { name: mcpTenantName, slug: mcpTenantSlug } }],
            returning: true,
            slug: 'tenants',
          },
          name: 'createDocuments',
        },
      },
      superAdminApiKey,
    )
    const superCreateJson = await superCreateRes.json()
    expect(superCreateJson.result?.isError).not.toBe(true)
    const mcpTenantDoc = superCreateJson.result?.structuredContent?.docs?.[0]?.doc
    const mcpTenantId = mcpTenantDoc?.id
    expect(mcpTenantId).toBeDefined()
    expect(mcpTenantDoc?.slug).toBe(mcpTenantSlug)

    const superDeleteRes = await mcpRequest(
      {
        id: 5,
        jsonrpc: '2.0',
        method: 'tools/call',
        params: {
          arguments: {
            id: mcpTenantId,
            slug: 'tenants',
          },
          name: 'deleteDocuments',
        },
      },
      superAdminApiKey,
    )
    const superDeleteJson = await superDeleteRes.json()
    expect(superDeleteJson.result?.isError).not.toBe(true)
  })
})
