import { randomUUID } from 'node:crypto'
import { getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { POST as restPOST } from '@/app/(payload)/api/[...slug]/route'
import config from '@/payload.config'
import type { Page, Tenant, User } from '@/payload-types'
import { getTenantNavigation } from '@/utilities/navigation'

const REORDER_URL = 'http://localhost:3000/api/reorder'

describe('Auto-generated tenant navigation & Pages ordering', () => {
  let payload: Payload
  const createdTenantIds: string[] = []
  const createdUserIds: string[] = []
  const createdPageIds: string[] = []

  let superAdmin: User
  let tenantAAdmin: User
  let tenantA: Tenant
  let tenantB: Tenant
  let tenantC: Tenant

  let homePage: Page
  let aboutPage: Page
  let servicesPage: Page
  let privacyPage: Page
  let termsPage: Page
  let hiddenPage: Page
  let draftPage: Page
  let tenantBPage: Page

  const tenantAAdminApiKey = randomUUID()

  beforeAll(async () => {
    payload = await getPayload({ config: await config })

    superAdmin = await payload.create({
      collection: 'users',
      data: {
        email: `nav-super-${randomUUID()}@example.com`,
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
        domain: `nav-a-${suffixA}.example.com`,
        name: `Nav Site A ${suffixA}`,
        slug: `nav-a-${suffixA}`,
      },
      overrideAccess: false,
      user: superAdmin,
    })
    createdTenantIds.push(tenantA.id)

    const suffixB = randomUUID().slice(0, 6)
    tenantB = await payload.create({
      collection: 'tenants',
      data: {
        domain: `nav-b-${suffixB}.example.com`,
        name: `Nav Site B ${suffixB}`,
        slug: `nav-b-${suffixB}`,
      },
      overrideAccess: false,
      user: superAdmin,
    })
    createdTenantIds.push(tenantB.id)

    const suffixC = randomUUID().slice(0, 6)
    tenantC = await payload.create({
      collection: 'tenants',
      data: {
        domain: `nav-c-${suffixC}.example.com`,
        name: `Nav Site C ${suffixC}`,
        slug: `nav-c-${suffixC}`,
      },
      overrideAccess: false,
      user: superAdmin,
    })
    createdTenantIds.push(tenantC.id)

    tenantAAdmin = await payload.create({
      collection: 'users',
      data: {
        apiKey: tenantAAdminApiKey,
        email: `nav-a-admin-${randomUUID()}@example.com`,
        password: 'test-password-123',
        roles: ['user'],
        tenants: [{ roles: ['tenant-admin'], tenant: tenantA.id }],
      },
      overrideAccess: false,
      user: superAdmin,
    })
    createdUserIds.push(tenantAAdmin.id)

    homePage = await payload.create({
      collection: 'pages',
      data: {
        _status: 'published',
        navLabel: 'Home',
        navLocations: ['header', 'footer-main'],
        slug: 'home',
        tenant: tenantA.id,
        title: 'Welcome Home',
      },
      overrideAccess: false,
      user: tenantAAdmin,
    })
    createdPageIds.push(homePage.id)

    aboutPage = await payload.create({
      collection: 'pages',
      data: {
        _status: 'published',
        navLocations: ['header', 'footer-main'],
        slug: 'about',
        tenant: tenantA.id,
        title: 'About Us',
      },
      overrideAccess: false,
      user: tenantAAdmin,
    })
    createdPageIds.push(aboutPage.id)

    servicesPage = await payload.create({
      collection: 'pages',
      data: {
        _status: 'published',
        navLabel: 'What We Do',
        navLocations: ['header'],
        slug: 'services',
        tenant: tenantA.id,
        title: 'Services Overview',
      },
      overrideAccess: false,
      user: tenantAAdmin,
    })
    createdPageIds.push(servicesPage.id)

    privacyPage = await payload.create({
      collection: 'pages',
      data: {
        _status: 'published',
        navLocations: ['footer-legal'],
        slug: 'privacy-policy',
        tenant: tenantA.id,
        title: 'Privacy Policy',
      },
      overrideAccess: false,
      user: tenantAAdmin,
    })
    createdPageIds.push(privacyPage.id)

    termsPage = await payload.create({
      collection: 'pages',
      data: {
        _status: 'published',
        navLabel: 'Terms',
        navLocations: ['footer-legal'],
        slug: 'terms-of-service',
        tenant: tenantA.id,
        title: 'Terms of Service',
      },
      overrideAccess: false,
      user: tenantAAdmin,
    })
    createdPageIds.push(termsPage.id)

    hiddenPage = await payload.create({
      collection: 'pages',
      data: {
        _status: 'published',
        slug: 'unlisted-campaign',
        tenant: tenantA.id,
        title: 'Unlisted Campaign',
      },
      overrideAccess: false,
      user: tenantAAdmin,
    })
    createdPageIds.push(hiddenPage.id)

    draftPage = await payload.create({
      collection: 'pages',
      data: {
        _status: 'draft',
        navLocations: ['header', 'footer-main', 'footer-legal'],
        slug: 'upcoming-launch',
        tenant: tenantA.id,
        title: 'Upcoming Launch',
      },
      draft: true,
      overrideAccess: false,
      user: tenantAAdmin,
    })
    createdPageIds.push(draftPage.id)

    tenantBPage = await payload.create({
      collection: 'pages',
      data: {
        _status: 'published',
        navLocations: ['header', 'footer-main', 'footer-legal'],
        slug: 'tenant-b-page',
        tenant: tenantB.id,
        title: 'Tenant B Only',
      },
      overrideAccess: false,
      user: superAdmin,
    })
    createdPageIds.push(tenantBPage.id)

    await payload.create({
      collection: 'header',
      data: {
        ctaButton: {
          label: 'Get Started',
          openInNewTab: false,
          url: '/contact',
        },
        extraLinks: [
          {
            label: 'Docs',
            openInNewTab: true,
            url: 'https://docs.example.com',
          },
        ],
        logoText: 'Nav Site A',
        tenant: tenantA.id,
      },
      overrideAccess: false,
      user: tenantAAdmin,
    })

    await payload.create({
      collection: 'footer',
      data: {
        copyrightText: '© 2026 Nav Site A',
        extraLinks: [
          {
            label: 'Status',
            location: 'footer-main',
            openInNewTab: true,
            url: 'https://status.example.com',
          },
          {
            label: 'Cookie Preferences',
            location: 'footer-legal',
            openInNewTab: false,
            url: 'https://consent.example.com',
          },
        ],
        tagline: 'Built for speed.',
        tenant: tenantA.id,
      },
      overrideAccess: false,
      user: tenantAAdmin,
    })
  })

  afterAll(async () => {
    for (const collection of ['header', 'footer'] as const) {
      await payload
        .delete({
          collection,
          overrideAccess: true,
          where: { tenant: { in: createdTenantIds } },
        })
        .catch(() => {})
    }
    for (const id of createdPageIds) {
      await payload.delete({ collection: 'pages', id, overrideAccess: true }).catch(() => {})
    }
    for (const id of createdTenantIds) {
      await payload.delete({ collection: 'tenants', id, overrideAccess: true }).catch(() => {})
    }
    for (const id of createdUserIds) {
      await payload.delete({ collection: 'users', id, overrideAccess: true }).catch(() => {})
    }
  })

  it('resolves tenant-scoped, published-only, _order-sorted links and appends global extraLinks', async () => {
    const nav = await getTenantNavigation({ payload, tenantId: tenantA.id })

    expect(nav.headerGlobal?.logoText).toBe('Nav Site A')
    expect(nav.footerGlobal?.tagline).toBe('Built for speed.')

    expect(nav.header).toEqual([
      { href: '/', label: 'Home', openInNewTab: false, source: 'page' },
      { href: '/about', label: 'About Us', openInNewTab: false, source: 'page' },
      { href: '/services', label: 'What We Do', openInNewTab: false, source: 'page' },
      { href: 'https://docs.example.com', label: 'Docs', openInNewTab: true, source: 'extra' },
    ])

    expect(nav.footerMain).toEqual([
      { href: '/', label: 'Home', openInNewTab: false, source: 'page' },
      { href: '/about', label: 'About Us', openInNewTab: false, source: 'page' },
      { href: 'https://status.example.com', label: 'Status', openInNewTab: true, source: 'extra' },
    ])

    expect(nav.footerLegal).toEqual([
      { href: '/privacy-policy', label: 'Privacy Policy', openInNewTab: false, source: 'page' },
      { href: '/terms-of-service', label: 'Terms', openInNewTab: false, source: 'page' },
      {
        href: 'https://consent.example.com',
        label: 'Cookie Preferences',
        openInNewTab: false,
        source: 'extra',
      },
    ])

    // Draft, unlisted, and other-tenant pages must never appear
    const allHrefs = [...nav.header, ...nav.footerMain, ...nav.footerLegal].map((l) => l.href)
    expect(allHrefs).not.toContain('/upcoming-launch')
    expect(allHrefs).not.toContain('/unlisted-campaign')
    expect(allHrefs).not.toContain('/tenant-b-page')
  })

  it('reflects live page reordering via Payload /api/reorder with drafts and multi-tenant enabled', async () => {
    expect(typeof homePage._order).toBe('string')
    expect(typeof servicesPage._order).toBe('string')

    // Move servicesPage before homePage via Payload's built-in orderable /api/reorder endpoint
    const reorderRes = await restPOST(
      new Request(REORDER_URL, {
        body: JSON.stringify({
          collectionSlug: 'pages',
          docsToMove: [servicesPage.id],
          newKeyWillBe: 'less',
          orderableFieldName: '_order',
          target: {
            id: homePage.id,
            key: homePage._order,
          },
        }),
        headers: {
          Authorization: `users API-Key ${tenantAAdminApiKey}`,
          'Content-Type': 'application/json',
        },
        method: 'POST',
      }),
      { params: Promise.resolve({ slug: ['reorder'] }) },
    )

    expect(reorderRes.status).toBe(200)
    const reorderJson = await reorderRes.json()
    expect(reorderJson.success).toBe(true)

    const navAfterReorder = await getTenantNavigation({ payload, tenantId: tenantA.id })
    expect(navAfterReorder.header.map((link) => link.href)).toEqual([
      '/services',
      '/',
      '/about',
      'https://docs.example.com',
    ])

    // Draft page stays excluded after reorder
    expect(navAfterReorder.header.map((link) => link.href)).not.toContain('/upcoming-launch')
  })

  it('returns empty navigation cleanly for a tenant without Header/Footer globals', async () => {
    const navB = await getTenantNavigation({ payload, tenantId: tenantB.id })
    expect(navB.headerGlobal).toBeNull()
    expect(navB.footerGlobal).toBeNull()
    expect(navB.header).toEqual([
      { href: '/tenant-b-page', label: 'Tenant B Only', openInNewTab: false, source: 'page' },
    ])
    expect(navB.footerMain).toEqual([
      { href: '/tenant-b-page', label: 'Tenant B Only', openInNewTab: false, source: 'page' },
    ])
    expect(navB.footerLegal).toEqual([
      { href: '/tenant-b-page', label: 'Tenant B Only', openInNewTab: false, source: 'page' },
    ])

    const navC = await getTenantNavigation({ payload, tenantId: tenantC.id })
    expect(navC.headerGlobal).toBeNull()
    expect(navC.footerGlobal).toBeNull()
    expect(navC.header).toEqual([])
    expect(navC.footerMain).toEqual([])
    expect(navC.footerLegal).toEqual([])
  })
})
