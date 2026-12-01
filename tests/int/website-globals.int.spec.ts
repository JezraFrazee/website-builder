import { randomUUID } from 'node:crypto'
import { getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { POST as restPOST } from '@/app/(payload)/api/[...slug]/route'
import config from '@/payload.config'
import type { ContactInfo, Footer, Header, Media, SiteMetadata, Tenant, User } from '@/payload-types'

const MCP_URL = 'http://localhost:3000/api/mcp'

const ONE_BY_ONE_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a8b0AAAAASUVORK5CYII=',
  'base64',
)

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

describe('Per-tenant website globals', () => {
  let payload: Payload
  const createdTenantIds: string[] = []
  const createdUserIds: string[] = []
  const createdMediaIds: string[] = []

  let superAdmin: User
  let tenantAAdmin: User
  let tenantAEditor: User
  let tenantBViewer: User
  let mixedRoleUser: User
  let unassignedUser: User
  let tenantA: Tenant
  let tenantB: Tenant
  let logoMedia: Media
  let faviconMedia: Media

  let tenantAHeader: Header
  let tenantBHeader: Header
  let tenantAFooter: Footer
  let tenantBFooter: Footer
  let tenantAContact: ContactInfo
  let tenantBContact: ContactInfo
  let tenantAMetadata: SiteMetadata
  let tenantBMetadata: SiteMetadata

  const superAdminApiKey = randomUUID()
  const tenantAAdminApiKey = randomUUID()
  const tenantBViewerApiKey = randomUUID()

  beforeAll(async () => {
    payload = await getPayload({ config: await config })

    superAdmin = await payload.create({
      collection: 'users',
      data: {
        apiKey: superAdminApiKey,
        email: `globals-super-${randomUUID()}@example.com`,
        password: 'test-password-123',
        roles: ['super-admin'],
      },
      overrideAccess: true,
    })
    createdUserIds.push(superAdmin.id)

    const suffixA = randomUUID().slice(0, 6)
    tenantA = await payload.create({
      collection: 'tenants',
      data: {
        domain: `northwind-${suffixA}.example.com`,
        name: `Northwind Studio ${suffixA}`,
        slug: `northwind-${suffixA}`,
      },
      overrideAccess: false,
      user: superAdmin,
    })
    createdTenantIds.push(tenantA.id)

    const suffixB = randomUUID().slice(0, 6)
    tenantB = await payload.create({
      collection: 'tenants',
      data: {
        domain: `aurora-${suffixB}.example.com`,
        name: `Aurora Labs ${suffixB}`,
        slug: `aurora-${suffixB}`,
      },
      overrideAccess: false,
      user: superAdmin,
    })
    createdTenantIds.push(tenantB.id)

    tenantAAdmin = await payload.create({
      collection: 'users',
      data: {
        apiKey: tenantAAdminApiKey,
        email: `globals-a-admin-${randomUUID()}@example.com`,
        password: 'test-password-123',
        roles: ['user'],
        tenants: [{ roles: ['tenant-admin'], tenant: tenantA.id }],
      },
      overrideAccess: false,
      user: superAdmin,
    })
    createdUserIds.push(tenantAAdmin.id)

    tenantAEditor = await payload.create({
      collection: 'users',
      data: {
        email: `globals-a-editor-${randomUUID()}@example.com`,
        password: 'test-password-123',
        roles: ['user'],
        tenants: [{ roles: ['tenant-editor'], tenant: tenantA.id }],
      },
      overrideAccess: false,
      user: superAdmin,
    })
    createdUserIds.push(tenantAEditor.id)

    tenantBViewer = await payload.create({
      collection: 'users',
      data: {
        apiKey: tenantBViewerApiKey,
        email: `globals-b-viewer-${randomUUID()}@example.com`,
        password: 'test-password-123',
        roles: ['user'],
        tenants: [{ roles: ['tenant-viewer'], tenant: tenantB.id }],
      },
      overrideAccess: false,
      user: superAdmin,
    })
    createdUserIds.push(tenantBViewer.id)

    mixedRoleUser = await payload.create({
      collection: 'users',
      data: {
        email: `globals-mixed-${randomUUID()}@example.com`,
        password: 'test-password-123',
        roles: ['user'],
        tenants: [
          { roles: ['tenant-admin'], tenant: tenantA.id },
          { roles: ['tenant-viewer'], tenant: tenantB.id },
        ],
      },
      overrideAccess: false,
      user: superAdmin,
    })
    createdUserIds.push(mixedRoleUser.id)

    unassignedUser = await payload.create({
      collection: 'users',
      data: {
        email: `globals-unassigned-${randomUUID()}@example.com`,
        password: 'test-password-123',
        roles: ['user'],
      },
      overrideAccess: false,
      user: superAdmin,
    })
    createdUserIds.push(unassignedUser.id)

    logoMedia = await payload.create({
      collection: 'media',
      data: {
        alt: 'Brand Logo',
      },
      file: {
        data: ONE_BY_ONE_PNG,
        mimetype: 'image/png',
        name: `logo-${randomUUID().slice(0, 6)}.png`,
        size: ONE_BY_ONE_PNG.length,
      },
      overrideAccess: true,
    })
    createdMediaIds.push(logoMedia.id)

    faviconMedia = await payload.create({
      collection: 'media',
      data: {
        alt: 'Site Favicon',
      },
      file: {
        data: ONE_BY_ONE_PNG,
        mimetype: 'image/png',
        name: `favicon-${randomUUID().slice(0, 6)}.png`,
        size: ONE_BY_ONE_PNG.length,
      },
      overrideAccess: true,
    })
    createdMediaIds.push(faviconMedia.id)

    tenantAHeader = await payload.create({
      collection: 'header',
      data: {
        ctaButton: {
          label: 'Book a Call',
          openInNewTab: false,
          url: '/contact',
        },
        extraLinks: [
          { label: 'Docs', openInNewTab: true, url: 'https://docs.northwind.example.com' },
          { label: 'Status', openInNewTab: true, url: 'https://status.northwind.example.com' },
        ],
        logo: logoMedia.id,
        logoText: 'Northwind Studio',
        tenant: tenantA.id,
      },
      overrideAccess: false,
      user: tenantAAdmin,
    })

    tenantBHeader = await payload.create({
      collection: 'header',
      data: {
        ctaButton: {
          label: 'Start Free Trial',
          openInNewTab: true,
          url: 'https://app.aurora.example.com/signup',
        },
        extraLinks: [{ label: 'API Docs', openInNewTab: true, url: 'https://api.aurora.example.com' }],
        logoText: 'Aurora Labs',
        tenant: tenantB.id,
      },
      overrideAccess: false,
      user: superAdmin,
    })

    tenantAFooter = await payload.create({
      collection: 'footer',
      data: {
        copyrightText: '© 2026 Northwind Studio. All rights reserved.',
        extraLinks: [
          {
            label: 'Careers',
            location: 'footer-main',
            openInNewTab: true,
            url: 'https://jobs.northwind.example.com',
          },
          {
            label: 'Security',
            location: 'footer-legal',
            openInNewTab: false,
            url: 'https://trust.northwind.example.com',
          },
        ],
        logo: logoMedia.id,
        socialLinks: [
          { platform: 'LinkedIn', url: 'https://linkedin.com/company/northwind' },
          { platform: 'GitHub', url: 'https://github.com/northwind' },
        ],
        tagline: 'Design-forward engineering for growing teams.',
        tenant: tenantA.id,
      },
      overrideAccess: false,
      user: tenantAAdmin,
    })

    tenantBFooter = await payload.create({
      collection: 'footer',
      data: {
        copyrightText: '© 2026 Aurora Labs Inc.',
        extraLinks: [
          { label: 'Changelog', openInNewTab: true, url: 'https://changelog.aurora.example.com' },
        ],
        socialLinks: [{ platform: 'X', url: 'https://x.com/auroralabs' }],
        tagline: 'Observability built for edge workloads.',
        tenant: tenantB.id,
      },
      overrideAccess: false,
      user: superAdmin,
    })

    tenantAContact = await payload.create({
      collection: 'contact-info',
      data: {
        address: {
          city: 'Portland',
          country: 'US',
          postalCode: '97209',
          state: 'OR',
          street: '412 NW 11th Ave',
        },
        businessHours: [
          { days: 'Mon - Fri', hours: '9:00 AM - 6:00 PM PT' },
          { days: 'Sat - Sun', hours: 'Closed' },
        ],
        businessName: 'Northwind Studio LLC',
        email: 'hello@northwind.example.com',
        mapUrl: 'https://maps.google.com/?q=412+NW+11th+Ave+Portland+OR',
        phone: '+1 (503) 555-0142',
        socialLinks: [{ platform: 'Instagram', url: 'https://instagram.com/northwind' }],
        tenant: tenantA.id,
      },
      overrideAccess: false,
      user: tenantAAdmin,
    })

    tenantBContact = await payload.create({
      collection: 'contact-info',
      data: {
        address: {
          city: 'Austin',
          country: 'US',
          postalCode: '78701',
          state: 'TX',
          street: '600 Congress Ave',
        },
        businessHours: [{ days: 'Mon - Fri', hours: '8:00 AM - 5:00 PM CT' }],
        businessName: 'Aurora Labs Inc.',
        email: 'support@aurora.example.com',
        mapUrl: 'https://maps.google.com/?q=600+Congress+Ave+Austin+TX',
        phone: '+1 (512) 555-0199',
        socialLinks: [{ platform: 'GitHub', url: 'https://github.com/auroralabs' }],
        tenant: tenantB.id,
      },
      overrideAccess: false,
      user: superAdmin,
    })

    tenantAMetadata = await payload.create({
      collection: 'site-metadata',
      data: {
        canonicalUrl: 'https://northwind.example.com',
        defaultDescription: 'Northwind Studio crafts custom digital products and brand websites.',
        defaultOgImage: logoMedia.id,
        defaultTitle: 'Northwind Studio — Digital Product Agency',
        favicon: faviconMedia.id,
        siteName: 'Northwind Studio',
        tenant: tenantA.id,
        titleTemplate: '%s | Northwind Studio',
      },
      overrideAccess: false,
      user: tenantAAdmin,
    })

    tenantBMetadata = await payload.create({
      collection: 'site-metadata',
      data: {
        canonicalUrl: 'https://aurora.example.com',
        defaultDescription: 'Real-time metrics and traces for distributed edge systems.',
        defaultTitle: 'Aurora Labs — Edge Observability',
        siteName: 'Aurora Labs',
        tenant: tenantB.id,
        titleTemplate: '%s — Aurora Labs',
      },
      overrideAccess: false,
      user: superAdmin,
    })
  })

  afterAll(async () => {
    for (const collection of ['header', 'footer', 'contact-info', 'site-metadata'] as const) {
      await payload
        .delete({
          collection,
          overrideAccess: true,
          where: {
            tenant: {
              in: createdTenantIds,
            },
          },
        })
        .catch(() => {})
    }

    for (const id of createdTenantIds) {
      await payload
        .delete({
          collection: 'tenants',
          id,
          overrideAccess: true,
        })
        .catch(() => {})
    }

    for (const id of createdMediaIds) {
      await payload
        .delete({
          collection: 'media',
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

  it('stores and retrieves all 4 per-tenant globals independently across 2 tenants', async () => {
    expect(tenantAHeader.logoText).toBe('Northwind Studio')
    expect(tenantAHeader.extraLinks).toHaveLength(2)
    expect(tenantAHeader.ctaButton).toMatchObject({ label: 'Book a Call', url: '/contact' })
    expect(tenantBHeader.logoText).toBe('Aurora Labs')
    expect(tenantBHeader.extraLinks).toHaveLength(1)

    expect(tenantAFooter.extraLinks).toHaveLength(2)
    expect(tenantAFooter.extraLinks?.[0]).toMatchObject({
      label: 'Careers',
      location: 'footer-main',
    })
    expect(tenantAFooter.extraLinks?.[1]).toMatchObject({
      label: 'Security',
      location: 'footer-legal',
    })
    expect(tenantAFooter.socialLinks).toHaveLength(2)
    expect(tenantAFooter.copyrightText).toContain('Northwind Studio')
    expect(tenantBFooter.tagline).toContain('edge workloads')
    expect(tenantBFooter.extraLinks?.[0]?.location).toBe('footer-main')

    const headerExtraField = payload.collections.header.config.fields.find(
      (f) => f.type === 'array' && f.name === 'extraLinks',
    )
    expect(headerExtraField?.type === 'array' ? headerExtraField.admin?.description : '').toContain(
      'navLocations',
    )

    const footerExtraField = payload.collections.footer.config.fields.find(
      (f) => f.type === 'array' && f.name === 'extraLinks',
    )
    expect(footerExtraField?.type === 'array' ? footerExtraField.admin?.description : '').toContain(
      'navLocations',
    )

    expect(tenantAContact.address).toMatchObject({
      city: 'Portland',
      postalCode: '97209',
      state: 'OR',
    })
    expect(tenantAContact.businessHours).toHaveLength(2)
    expect(tenantBContact.address?.city).toBe('Austin')

    expect(tenantAMetadata.siteName).toBe('Northwind Studio')
    expect(tenantAMetadata.titleTemplate).toBe('%s | Northwind Studio')
    expect(tenantAMetadata.canonicalUrl).toBe('https://northwind.example.com')
    expect(tenantBMetadata.siteName).toBe('Aurora Labs')

    for (const slug of ['header', 'footer', 'contact-info', 'site-metadata'] as const) {
      const collectionConfig = payload.collections[slug]?.config
      expect(collectionConfig?.admin?.group).toBe('Site Globals')
      expect(collectionConfig?.disableDuplicate).toBe(true)
    }
  })

  it('enforces single-document-per-tenant uniqueness for all 4 globals (isGlobal: true)', async () => {
    await expect(
      payload.create({
        collection: 'header',
        data: { logoText: 'Duplicate Header', tenant: tenantA.id },
        overrideAccess: false,
        user: superAdmin,
      }),
    ).rejects.toThrow()

    await expect(
      payload.create({
        collection: 'footer',
        data: { tagline: 'Duplicate Footer', tenant: tenantA.id },
        overrideAccess: false,
        user: superAdmin,
      }),
    ).rejects.toThrow()

    await expect(
      payload.create({
        collection: 'contact-info',
        data: { businessName: 'Duplicate Contact', tenant: tenantA.id },
        overrideAccess: false,
        user: superAdmin,
      }),
    ).rejects.toThrow()

    await expect(
      payload.create({
        collection: 'site-metadata',
        data: { siteName: 'Duplicate Metadata', tenant: tenantA.id },
        overrideAccess: false,
        user: superAdmin,
      }),
    ).rejects.toThrow()
  })

  it('enforces tenant isolation and role-based access rules across globals', async () => {
    const aHeaders = await payload.find({
      collection: 'header',
      overrideAccess: false,
      user: tenantAAdmin,
    })
    expect(aHeaders.docs.map((doc) => doc.id)).toEqual([tenantAHeader.id])

    const bMetadata = await payload.find({
      collection: 'site-metadata',
      overrideAccess: false,
      user: tenantBViewer,
    })
    expect(bMetadata.docs.map((doc) => doc.id)).toEqual([tenantBMetadata.id])

    const editorUpdated = await payload.update({
      collection: 'header',
      data: { logoText: 'Northwind Studio Updated' },
      id: tenantAHeader.id,
      overrideAccess: false,
      user: tenantAEditor,
    })
    expect(editorUpdated.logoText).toBe('Northwind Studio Updated')

    await expect(
      payload.delete({
        collection: 'header',
        id: tenantAHeader.id,
        overrideAccess: false,
        user: tenantAEditor,
      }),
    ).rejects.toThrow()

    await expect(
      payload.update({
        collection: 'header',
        data: { logoText: 'Cross-Tenant Mutation' },
        id: tenantBHeader.id,
        overrideAccess: false,
        user: tenantAEditor,
      }),
    ).rejects.toThrow()

    await expect(
      payload.update({
        collection: 'site-metadata',
        data: { siteName: 'Viewer Mutation' },
        id: tenantBMetadata.id,
        overrideAccess: false,
        user: tenantBViewer,
      }),
    ).rejects.toThrow()

    const mixedUpdated = await payload.update({
      collection: 'header',
      data: { logoText: 'Northwind Studio' },
      id: tenantAHeader.id,
      overrideAccess: false,
      user: mixedRoleUser,
    })
    expect(mixedUpdated.logoText).toBe('Northwind Studio')

    await expect(
      payload.update({
        collection: 'header',
        data: { logoText: 'Spoofed Tenant Mutation', tenant: tenantA.id },
        id: tenantBHeader.id,
        overrideAccess: false,
        user: mixedRoleUser,
      }),
    ).rejects.toThrow()

    await expect(
      payload.find({
        collection: 'header',
        overrideAccess: false,
        user: unassignedUser,
      }),
    ).rejects.toThrow()

    const publicHeader = await payload.find({
      collection: 'header',
      overrideAccess: false,
      where: {
        tenant: { equals: tenantA.id },
      },
    })
    expect(publicHeader.docs.map((doc) => doc.id)).toEqual([tenantAHeader.id])

    await expect(
      payload.update({
        collection: 'header',
        data: { logoText: 'Public Mutation' },
        id: tenantAHeader.id,
        overrideAccess: false,
      }),
    ).rejects.toThrow()
  })

  it('exposes all 4 globals via MCP while respecting tenant isolation and role permissions', async () => {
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
    expect(infoText).toContain('header')
    expect(infoText).toContain('footer')
    expect(infoText).toContain('contact-info')
    expect(infoText).toContain('site-metadata')

    const aFindRes = await mcpRequest(
      {
        id: 2,
        jsonrpc: '2.0',
        method: 'tools/call',
        params: {
          arguments: { slug: 'site-metadata' },
          name: 'findDocuments',
        },
      },
      tenantAAdminApiKey,
    )
    const aFindJson = await aFindRes.json()
    expect(aFindJson.result?.isError).not.toBe(true)
    const aFindText: string = aFindJson.result?.content?.[0]?.text ?? ''
    expect(aFindText).toContain('Northwind Studio')
    expect(aFindText).not.toContain('Aurora Labs')

    const aUpdateRes = await mcpRequest(
      {
        id: 3,
        jsonrpc: '2.0',
        method: 'tools/call',
        params: {
          arguments: {
            data: { phone: '+1 (503) 555-0199' },
            id: tenantAContact.id,
            returning: true,
            slug: 'contact-info',
          },
          name: 'updateDocument',
        },
      },
      tenantAAdminApiKey,
    )
    const aUpdateJson = await aUpdateRes.json()
    expect(aUpdateJson.result?.isError).not.toBe(true)
    expect(aUpdateJson.result?.content?.[0]?.text).toContain('+1 (503) 555-0199')

    const crossUpdateRes = await mcpRequest(
      {
        id: 4,
        jsonrpc: '2.0',
        method: 'tools/call',
        params: {
          arguments: {
            data: { phone: '+1 (512) 555-0000' },
            id: tenantBContact.id,
            slug: 'contact-info',
          },
          name: 'updateDocument',
        },
      },
      tenantAAdminApiKey,
    )
    const crossUpdateJson = await crossUpdateRes.json()
    expect(crossUpdateJson.result?.isError).toBe(true)

    const bFindRes = await mcpRequest(
      {
        id: 5,
        jsonrpc: '2.0',
        method: 'tools/call',
        params: {
          arguments: { slug: 'footer' },
          name: 'findDocuments',
        },
      },
      tenantBViewerApiKey,
    )
    const bFindJson = await bFindRes.json()
    expect(bFindJson.result?.isError).not.toBe(true)
    const bFindText: string = bFindJson.result?.content?.[0]?.text ?? ''
    expect(bFindText).toContain('Aurora Labs')
    expect(bFindText).not.toContain('Northwind Studio')

    const bUpdateRes = await mcpRequest(
      {
        id: 6,
        jsonrpc: '2.0',
        method: 'tools/call',
        params: {
          arguments: {
            data: { tagline: 'Blocked viewer edit' },
            id: tenantBFooter.id,
            slug: 'footer',
          },
          name: 'updateDocument',
        },
      },
      tenantBViewerApiKey,
    )
    const bUpdateJson = await bUpdateRes.json()
    expect(bUpdateJson.result?.isError).toBe(true)
  })

  it('cleans up per-tenant global documents when a tenant is deleted', async () => {
    const suffix = randomUUID().slice(0, 6)
    const tempTenant = await payload.create({
      collection: 'tenants',
      data: {
        name: `Ephemeral Site ${suffix}`,
        slug: `ephemeral-site-${suffix}`,
      },
      overrideAccess: false,
      user: superAdmin,
    })
    createdTenantIds.push(tempTenant.id)

    const tempHeader = await payload.create({
      collection: 'header',
      data: {
        logoText: 'Ephemeral Header',
        tenant: tempTenant.id,
      },
      overrideAccess: false,
      user: superAdmin,
    })

    const tempMetadata = await payload.create({
      collection: 'site-metadata',
      data: {
        siteName: 'Ephemeral Site',
        tenant: tempTenant.id,
      },
      overrideAccess: false,
      user: superAdmin,
    })

    await payload.delete({
      collection: 'tenants',
      id: tempTenant.id,
      overrideAccess: false,
      user: superAdmin,
    })

    const remainingHeaders = await payload.find({
      collection: 'header',
      overrideAccess: true,
      where: { id: { equals: tempHeader.id } },
    })
    expect(remainingHeaders.docs).toHaveLength(0)

    const remainingMetadata = await payload.find({
      collection: 'site-metadata',
      overrideAccess: true,
      where: { id: { equals: tempMetadata.id } },
    })
    expect(remainingMetadata.docs).toHaveLength(0)
  })
})
