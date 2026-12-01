import { randomUUID } from 'node:crypto'
import { getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { POST as restPOST } from '@/app/(payload)/api/[...slug]/route'
import config from '@/payload.config'
import type { Faq, Page, Redirect, Tenant, Testimonial, User } from '@/payload-types'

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

const lexicalParagraph = (text: string): Faq['answer'] => ({
  root: {
    children: [
      {
        children: [
          {
            detail: 0,
            format: 0,
            mode: 'normal',
            style: '',
            text,
            type: 'text',
            version: 1,
          },
        ],
        direction: 'ltr',
        format: '',
        indent: 0,
        textFormat: 0,
        textStyle: '',
        type: 'paragraph',
        version: 1,
      },
    ],
    direction: 'ltr',
    format: '',
    indent: 0,
    type: 'root',
    version: 1,
  },
})

describe('Tenant-scoped website builder collections', () => {
  let payload: Payload

  const createdPageIds: string[] = []
  const createdRedirectIds: string[] = []
  const createdFaqIds: string[] = []
  const createdTestimonialIds: string[] = []
  const createdTenantIds: string[] = []
  const createdUserIds: string[] = []

  let superAdmin: User
  let tenantAAdmin: User
  let tenantBViewer: User
  let mixedRoleUser: User
  let unassignedUser: User
  let tenantA: Tenant
  let tenantB: Tenant

  let tenantAFaq: Faq
  let tenantBFaq: Faq
  let tenantATestimonial: Testimonial
  let tenantBTestimonial: Testimonial
  let tenantAPage: Page
  let tenantBPage: Page
  let tenantADraftPage: Page
  let tenantARedirect: Redirect
  let tenantBRedirect: Redirect

  const superAdminApiKey = randomUUID()
  const tenantAAdminApiKey = randomUUID()

  beforeAll(async () => {
    payload = await getPayload({ config: await config })

    superAdmin = await payload.create({
      collection: 'users',
      data: {
        apiKey: superAdminApiKey,
        email: `wb-super-${randomUUID()}@example.com`,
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
        domain: `alpha-${suffixA}.example.com`,
        name: `Alpha Site ${suffixA}`,
        slug: `alpha-${suffixA}`,
      },
      overrideAccess: false,
      user: superAdmin,
    })
    createdTenantIds.push(tenantA.id)

    const suffixB = randomUUID().slice(0, 6)
    tenantB = await payload.create({
      collection: 'tenants',
      data: {
        domain: `beta-${suffixB}.example.com`,
        name: `Beta Site ${suffixB}`,
        slug: `beta-${suffixB}`,
      },
      overrideAccess: false,
      user: superAdmin,
    })
    createdTenantIds.push(tenantB.id)

    tenantAAdmin = await payload.create({
      collection: 'users',
      data: {
        apiKey: tenantAAdminApiKey,
        email: `wb-tenant-a-${randomUUID()}@example.com`,
        password: 'test-password-123',
        roles: ['user'],
        tenants: [{ roles: ['tenant-admin'], tenant: tenantA.id }],
      },
      overrideAccess: false,
      user: superAdmin,
    })
    createdUserIds.push(tenantAAdmin.id)

    tenantBViewer = await payload.create({
      collection: 'users',
      data: {
        email: `wb-tenant-b-${randomUUID()}@example.com`,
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
        email: `wb-mixed-${randomUUID()}@example.com`,
        password: 'test-password-123',
        roles: ['user'],
        tenants: [
          { roles: ['tenant-editor'], tenant: tenantA.id },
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
        email: `wb-unassigned-${randomUUID()}@example.com`,
        password: 'test-password-123',
      },
      overrideAccess: false,
      user: superAdmin,
    })
    createdUserIds.push(unassignedUser.id)

    tenantAFaq = await payload.create({
      collection: 'faqs',
      data: {
        answer: lexicalParagraph('Alpha ships within 24 hours.'),
        category: 'Shipping',
        question: 'How fast does Alpha ship?',
        tenant: tenantA.id,
      },
      overrideAccess: false,
      user: tenantAAdmin,
    })
    createdFaqIds.push(tenantAFaq.id)

    tenantBFaq = await payload.create({
      collection: 'faqs',
      data: {
        answer: lexicalParagraph('Beta is invite-only.'),
        category: 'Access',
        question: 'How do I join Beta?',
        tenant: tenantB.id,
      },
      overrideAccess: false,
      user: superAdmin,
    })
    createdFaqIds.push(tenantBFaq.id)

    tenantATestimonial = await payload.create({
      collection: 'testimonials',
      data: {
        authorName: 'Maya Lin',
        authorRole: 'CTO',
        company: 'Northstar Labs',
        quote: 'Alpha cut our launch time in half.',
        rating: 5,
        tenant: tenantA.id,
      },
      overrideAccess: false,
      user: tenantAAdmin,
    })
    createdTestimonialIds.push(tenantATestimonial.id)

    tenantBTestimonial = await payload.create({
      collection: 'testimonials',
      data: {
        authorName: 'Sam Patel',
        authorRole: 'Founder',
        company: 'Orbit Co',
        quote: 'Beta powers our entire storefront.',
        rating: 4,
        tenant: tenantB.id,
      },
      overrideAccess: false,
      user: superAdmin,
    })
    createdTestimonialIds.push(tenantBTestimonial.id)

    tenantAPage = await payload.create({
      collection: 'pages',
      data: {
        _status: 'published',
        layout: [
          {
            alignment: 'center',
            blockType: 'hero',
            eyebrow: 'Welcome',
            heading: 'Alpha Home Hero',
            links: [{ appearance: 'primary', label: 'Get Started', url: '/contact' }],
            subheading: 'Build multi-tenant sites fast.',
          },
          {
            blockType: 'content',
            columns: [{ richText: lexicalParagraph('Alpha rich content body.'), size: 'full' }],
          },
          {
            blockType: 'features',
            columns: '3',
            heading: 'Why Alpha',
            items: [
              { description: 'Fast edge delivery.', icon: 'zap', title: 'Fast' },
              { description: 'Isolated tenants.', icon: 'shield', title: 'Secure' },
            ],
          },
          {
            blockType: 'faqSection',
            faqs: [tenantAFaq.id],
            heading: 'Common Questions',
          },
          {
            blockType: 'testimonialsSection',
            displayStyle: 'grid',
            heading: 'Loved by Teams',
            testimonials: [tenantATestimonial.id],
          },
          {
            blockType: 'callToAction',
            description: 'Start building today.',
            heading: 'Ready to launch?',
            links: [{ appearance: 'primary', label: 'Sign Up', url: '/signup' }],
            style: 'accent',
          },
          {
            blockType: 'contactSection',
            heading: 'Talk to Sales',
            recipientEmail: 'sales@alpha.example.com',
            submitLabel: 'Send Inquiry',
          },
        ],
        seo: {
          description: 'Alpha homepage description',
          title: 'Alpha — Home',
        },
        navLabel: 'Home',
        navLocations: ['header', 'footer-main'],
        slug: 'home',
        tenant: tenantA.id,
        title: 'Alpha Home',
      },
      overrideAccess: false,
      user: tenantAAdmin,
    })
    createdPageIds.push(tenantAPage.id)

    tenantBPage = await payload.create({
      collection: 'pages',
      data: {
        _status: 'published',
        layout: [
          {
            blockType: 'hero',
            heading: 'Beta Home Hero',
          },
          {
            blockType: 'faqSection',
            faqs: [tenantBFaq.id],
            heading: 'Beta FAQ',
          },
          {
            blockType: 'testimonialsSection',
            heading: 'Beta Reviews',
            testimonials: [tenantBTestimonial.id],
          },
        ],
        slug: 'home',
        tenant: tenantB.id,
        title: 'Beta Home',
      },
      overrideAccess: false,
      user: superAdmin,
    })
    createdPageIds.push(tenantBPage.id)

    tenantADraftPage = await payload.create({
      collection: 'pages',
      data: {
        _status: 'draft',
        layout: [{ blockType: 'hero', heading: 'Upcoming Pricing' }],
        tenant: tenantA.id,
        title: 'Pricing Preview',
      },
      draft: true,
      overrideAccess: false,
      user: tenantAAdmin,
    })
    createdPageIds.push(tenantADraftPage.id)

    tenantARedirect = await payload.create({
      collection: 'redirects',
      data: {
        from: '/legacy-home',
        redirectType: '301',
        tenant: tenantA.id,
        to: {
          reference: tenantAPage.id,
          type: 'reference',
        },
      },
      overrideAccess: false,
      user: tenantAAdmin,
    })
    createdRedirectIds.push(tenantARedirect.id)

    tenantBRedirect = await payload.create({
      collection: 'redirects',
      data: {
        from: '/legacy-home',
        redirectType: '302',
        tenant: tenantB.id,
        to: {
          type: 'custom',
          url: 'https://beta.example.com/new-home',
        },
      },
      overrideAccess: false,
      user: superAdmin,
    })
    createdRedirectIds.push(tenantBRedirect.id)
  })

  afterAll(async () => {
    for (const id of createdRedirectIds) {
      await payload.delete({ collection: 'redirects', id, overrideAccess: true }).catch(() => {})
    }
    for (const id of createdPageIds) {
      await payload.delete({ collection: 'pages', id, overrideAccess: true }).catch(() => {})
    }
    for (const id of createdFaqIds) {
      await payload.delete({ collection: 'faqs', id, overrideAccess: true }).catch(() => {})
    }
    for (const id of createdTestimonialIds) {
      await payload.delete({ collection: 'testimonials', id, overrideAccess: true }).catch(() => {})
    }
    for (const id of createdTenantIds) {
      await payload.delete({ collection: 'tenants', id, overrideAccess: true }).catch(() => {})
    }
    for (const id of createdUserIds) {
      await payload.delete({ collection: 'users', id, overrideAccess: true }).catch(() => {})
    }
  })

  it('allows identical slugs across different tenants while enforcing uniqueness per tenant', async () => {
    expect(tenantAPage.slug).toBe('home')
    expect(tenantBPage.slug).toBe('home')
    expect(tenantADraftPage.slug).toBe('pricing-preview')

    const populatedPage = await payload.findByID({
      collection: 'pages',
      depth: 2,
      id: tenantAPage.id,
      overrideAccess: false,
      user: tenantAAdmin,
    })

    expect(populatedPage.layout).toHaveLength(7)
    expect(populatedPage.seo?.title).toBe('Alpha — Home')

    const faqBlock = populatedPage.layout?.find((b) => b.blockType === 'faqSection')
    expect(faqBlock && 'faqs' in faqBlock ? faqBlock.faqs : []).toHaveLength(1)
    const populatedFaq =
      faqBlock && 'faqs' in faqBlock ? (faqBlock.faqs[0] as Faq) : undefined
    expect(populatedFaq?.question).toBe('How fast does Alpha ship?')

    const testimonialBlock = populatedPage.layout?.find(
      (b) => b.blockType === 'testimonialsSection',
    )
    const populatedTestimonial =
      testimonialBlock && 'testimonials' in testimonialBlock
        ? (testimonialBlock.testimonials[0] as Testimonial)
        : undefined
    expect(populatedTestimonial?.authorName).toBe('Maya Lin')

    await expect(
      payload.create({
        collection: 'pages',
        data: {
          _status: 'published',
          slug: 'home',
          tenant: tenantA.id,
          title: 'Duplicate Alpha Home',
        },
        overrideAccess: false,
        user: tenantAAdmin,
      }),
    ).rejects.toThrow()
  })

  it('validates redirects (reference & custom), per-tenant uniqueness, and path format', async () => {
    expect(tenantARedirect.from).toBe('/legacy-home')
    expect(tenantBRedirect.from).toBe('/legacy-home')
    expect(tenantARedirect.to?.type).toBe('reference')
    expect(tenantBRedirect.to?.type).toBe('custom')
    expect(tenantBRedirect.to?.url).toBe('https://beta.example.com/new-home')

    await expect(
      payload.create({
        collection: 'redirects',
        data: {
          from: '/legacy-home',
          redirectType: '301',
          tenant: tenantA.id,
          to: { type: 'custom', url: '/other' },
        },
        overrideAccess: false,
        user: tenantAAdmin,
      }),
    ).rejects.toThrow()

    await expect(
      payload.create({
        collection: 'redirects',
        data: {
          from: 'no-leading-slash',
          redirectType: '301',
          tenant: tenantA.id,
          to: { type: 'custom', url: '/dest' },
        },
        overrideAccess: false,
        user: tenantAAdmin,
      }),
    ).rejects.toThrow()

    await expect(
      payload.create({
        collection: 'redirects',
        data: {
          from: '/missing-ref',
          redirectType: '301',
          tenant: tenantA.id,
          to: { type: 'reference' },
        },
        overrideAccess: false,
        user: tenantAAdmin,
      }),
    ).rejects.toThrow()
  })

  it('enforces public visibility and tenant isolation for users and roles', async () => {
    const publicPages = await payload.find({
      collection: 'pages',
      overrideAccess: false,
      where: { id: { in: [tenantAPage.id, tenantBPage.id, tenantADraftPage.id] } },
    })
    expect(publicPages.docs.map((p) => p.id).sort()).toEqual(
      [tenantAPage.id, tenantBPage.id].sort(),
    )

    const publicFaqs = await payload.find({
      collection: 'faqs',
      overrideAccess: false,
      where: { id: { in: [tenantAFaq.id, tenantBFaq.id] } },
    })
    expect(publicFaqs.docs.map((f) => f.id).sort()).toEqual([tenantAFaq.id, tenantBFaq.id].sort())

    const publicRedirects = await payload.find({
      collection: 'redirects',
      overrideAccess: false,
      where: { id: { in: [tenantARedirect.id, tenantBRedirect.id] } },
    })
    expect(publicRedirects.docs.map((r) => r.id).sort()).toEqual(
      [tenantARedirect.id, tenantBRedirect.id].sort(),
    )

    const tenantAVisibleFaqs = await payload.find({
      collection: 'faqs',
      overrideAccess: false,
      user: tenantAAdmin,
      where: { id: { in: [tenantAFaq.id, tenantBFaq.id] } },
    })
    expect(tenantAVisibleFaqs.docs.map((f) => f.id)).toEqual([tenantAFaq.id])

    const tenantAVisibleRedirects = await payload.find({
      collection: 'redirects',
      overrideAccess: false,
      user: tenantAAdmin,
      where: { id: { in: [tenantARedirect.id, tenantBRedirect.id] } },
    })
    expect(tenantAVisibleRedirects.docs.map((r) => r.id)).toEqual([tenantARedirect.id])

    const tenantAPages = await payload.find({
      collection: 'pages',
      overrideAccess: false,
      user: tenantAAdmin,
      where: { id: { in: [tenantAPage.id, tenantBPage.id, tenantADraftPage.id] } },
    })
    expect(tenantAPages.docs.map((p) => p.id).sort()).toEqual(
      [tenantAPage.id, tenantADraftPage.id].sort(),
    )

    const tenantBVisiblePages = await payload.find({
      collection: 'pages',
      overrideAccess: false,
      user: tenantBViewer,
      where: { id: { in: [tenantAPage.id, tenantBPage.id] } },
    })
    expect(tenantBVisiblePages.docs.map((p) => p.id)).toEqual([tenantBPage.id])

    const tenantAVisibleTestimonials = await payload.find({
      collection: 'testimonials',
      overrideAccess: false,
      user: tenantAAdmin,
      where: { id: { in: [tenantATestimonial.id, tenantBTestimonial.id] } },
    })
    expect(tenantAVisibleTestimonials.docs.map((t) => t.id)).toEqual([tenantATestimonial.id])

    await expect(
      payload.find({
        collection: 'pages',
        overrideAccess: false,
        user: unassignedUser,
      }),
    ).rejects.toThrow()

    await expect(
      payload.create({
        collection: 'pages',
        data: {
          slug: 'viewer-blocked',
          tenant: tenantB.id,
          title: 'Viewer Blocked',
        },
        overrideAccess: false,
        user: tenantBViewer,
      }),
    ).rejects.toThrow()

    await expect(
      payload.update({
        collection: 'pages',
        data: { title: 'Viewer Cannot Edit' },
        id: tenantBPage.id,
        overrideAccess: false,
        user: tenantBViewer,
      }),
    ).rejects.toThrow()

    await expect(
      payload.create({
        collection: 'faqs',
        data: {
          answer: lexicalParagraph('Cross-tenant write blocked'),
          question: 'Unauthorized FAQ',
          tenant: tenantB.id,
        },
        overrideAccess: false,
        user: tenantAAdmin,
      }),
    ).rejects.toThrow()

    await expect(
      payload.create({
        collection: 'testimonials',
        data: {
          authorName: 'Mixed Role Blocked',
          quote: 'Should fail on viewer tenant B',
          tenant: tenantB.id,
        },
        overrideAccess: false,
        user: mixedRoleUser,
      }),
    ).rejects.toThrow()

    await expect(
      payload.update({
        collection: 'pages',
        data: { tenant: tenantB.id },
        id: tenantAPage.id,
        overrideAccess: false,
        user: mixedRoleUser,
      }),
    ).rejects.toThrow()

    await expect(
      payload.create({
        collection: 'testimonials',
        data: {
          authorName: 'Bad Rating',
          quote: 'Out of bounds rating',
          rating: 6,
          tenant: tenantA.id,
        },
        overrideAccess: false,
        user: tenantAAdmin,
      }),
    ).rejects.toThrow()
  })

  it('exposes website collections through MCP with tenant isolation', async () => {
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
    expect(infoText).toContain('pages')
    expect(infoText).toContain('redirects')
    expect(infoText).toContain('faqs')
    expect(infoText).toContain('testimonials')

    const findPagesRes = await mcpRequest(
      {
        id: 2,
        jsonrpc: '2.0',
        method: 'tools/call',
        params: {
          arguments: { slug: 'pages' },
          name: 'findDocuments',
        },
      },
      tenantAAdminApiKey,
    )
    const findPagesJson = await findPagesRes.json()
    expect(findPagesJson.result?.isError).not.toBe(true)
    const findPagesText: string = findPagesJson.result?.content?.[0]?.text ?? ''
    expect(findPagesText).toContain('Alpha Home')
    expect(findPagesText).not.toContain('Beta Home')

    const crossTenantCreateRes = await mcpRequest(
      {
        id: 3,
        jsonrpc: '2.0',
        method: 'tools/call',
        params: {
          arguments: {
            documents: [
              {
                data: {
                  authorName: 'Unauthorized MCP Author',
                  quote: 'Should fail for tenant B',
                  tenant: tenantB.id,
                },
              },
            ],
            slug: 'testimonials',
          },
          name: 'createDocuments',
        },
      },
      tenantAAdminApiKey,
    )
    const crossTenantCreateJson = await crossTenantCreateRes.json()
    expect(crossTenantCreateJson.result?.isError).toBe(true)

    const validCreateRes = await mcpRequest(
      {
        id: 4,
        jsonrpc: '2.0',
        method: 'tools/call',
        params: {
          arguments: {
            documents: [
              {
                data: {
                  authorName: 'MCP Verified Author',
                  company: 'MCP Inc',
                  quote: 'Created via MCP tool.',
                  rating: 5,
                  tenant: tenantA.id,
                },
              },
            ],
            returning: true,
            slug: 'testimonials',
          },
          name: 'createDocuments',
        },
      },
      tenantAAdminApiKey,
    )
    const validCreateJson = await validCreateRes.json()
    expect(validCreateJson.result?.isError).not.toBe(true)
    const createdMcpDoc = validCreateJson.result?.structuredContent?.docs?.[0]?.doc
    expect(createdMcpDoc?.id).toBeDefined()
    if (createdMcpDoc?.id) {
      createdTestimonialIds.push(createdMcpDoc.id)
    }
  })

  it('enables orderable (_order populated and sortable) on pages, faqs, and testimonials and stores page nav fields', async () => {
    expect(payload.collections.pages.config.orderable).toBe(true)
    expect(payload.collections.faqs.config.orderable).toBe(true)
    expect(payload.collections.testimonials.config.orderable).toBe(true)

    expect(tenantAPage.navLocations).toEqual(['header', 'footer-main'])
    expect(tenantAPage.navLabel).toBe('Home')
    expect(typeof tenantAPage._order).toBe('string')
    expect(typeof tenantADraftPage._order).toBe('string')

    const secondFaq = await payload.create({
      collection: 'faqs',
      data: {
        answer: lexicalParagraph('Alpha offers 30-day returns.'),
        category: 'Returns',
        question: 'What is the return policy?',
        tenant: tenantA.id,
      },
      overrideAccess: false,
      user: tenantAAdmin,
    })
    createdFaqIds.push(secondFaq.id)

    expect(typeof tenantAFaq._order).toBe('string')
    expect(typeof secondFaq._order).toBe('string')
    expect((tenantAFaq._order ?? '') < (secondFaq._order ?? '')).toBe(true)

    const sortedFaqs = await payload.find({
      collection: 'faqs',
      overrideAccess: false,
      sort: '_order',
      user: tenantAAdmin,
      where: { id: { in: [tenantAFaq.id, secondFaq.id] } },
    })
    expect(sortedFaqs.docs.map((doc) => doc.id)).toEqual([tenantAFaq.id, secondFaq.id])

    const secondTestimonial = await payload.create({
      collection: 'testimonials',
      data: {
        authorName: 'Devon Brooks',
        company: 'Lumen Co',
        quote: 'Smooth migration and crisp tooling.',
        rating: 5,
        tenant: tenantA.id,
      },
      overrideAccess: false,
      user: tenantAAdmin,
    })
    createdTestimonialIds.push(secondTestimonial.id)

    expect(typeof tenantATestimonial._order).toBe('string')
    expect(typeof secondTestimonial._order).toBe('string')
    expect((tenantATestimonial._order ?? '') < (secondTestimonial._order ?? '')).toBe(true)

    const sortedTestimonials = await payload.find({
      collection: 'testimonials',
      overrideAccess: false,
      sort: '_order',
      user: tenantAAdmin,
      where: { id: { in: [tenantATestimonial.id, secondTestimonial.id] } },
    })
    expect(sortedTestimonials.docs.map((doc) => doc.id)).toEqual([
      tenantATestimonial.id,
      secondTestimonial.id,
    ])
  })
})
