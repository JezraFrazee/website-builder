import { render } from '@testing-library/react'
import { randomUUID } from 'node:crypto'
import { getPayload, type Block, type Field, type Payload } from 'payload'
import React from 'react'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { RenderBlocks } from '@/components/blocks'
import config from '@/payload.config'
import type { Faq, Page, Tenant, Testimonial, User } from '@/payload-types'

const REQUIRED_BLOCKS: ReadonlyArray<{ label: string; slug: string }> = [
  { label: 'Hero', slug: 'hero' },
  { label: 'CTA', slug: 'callToAction' },
  { label: 'Testimonial', slug: 'testimonial' },
  { label: 'Testimonials', slug: 'testimonialsSection' },
  { label: 'Testimonials - featured', slug: 'testimonialsFeatured' },
  { label: 'FAQs', slug: 'faqSection' },
  { label: 'About', slug: 'about' },
  { label: 'Values', slug: 'values' },
  { label: 'Process', slug: 'process' },
  { label: 'Contact', slug: 'contactSection' },
  { label: 'Gallery', slug: 'gallery' },
  { label: 'Gallery - featured', slug: 'galleryFeatured' },
  { label: 'Case studies', slug: 'caseStudies' },
  { label: 'Case study - details', slug: 'caseStudyDetails' },
  { label: 'Case studies - featured', slug: 'caseStudiesFeatured' },
  { label: 'Services', slug: 'services' },
  { label: 'Service - details', slug: 'serviceDetails' },
  { label: 'Services - featured', slug: 'servicesFeatured' },
  { label: 'Featured Gallery Items', slug: 'featuredGalleryItems' },
  { label: 'Newsletter', slug: 'newsletter' },
  { label: 'Blog posts', slug: 'blogPosts' },
  { label: 'Blog posts - featured', slug: 'blogPostsFeatured' },
  { label: 'Blog post - details', slug: 'blogPostDetails' },
  { label: 'Terms & conditions', slug: 'termsAndConditions' },
  { label: 'Privacy policy', slug: 'privacyPolicy' },
  { label: 'Cookie policy', slug: 'cookiePolicy' },
]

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

const findLayoutBlocks = (fields: Field[]): Block[] => {
  for (const field of fields) {
    if (field.type === 'blocks' && field.name === 'layout') {
      return field.blocks
    }
    if (field.type === 'tabs') {
      for (const tab of field.tabs) {
        const found = findLayoutBlocks(tab.fields)
        if (found.length > 0) return found
      }
    }
  }
  return []
}

describe('Page placeholder blocks', () => {
  let payload: Payload

  const createdPageIds: string[] = []
  const createdFaqIds: string[] = []
  const createdTestimonialIds: string[] = []
  const createdTenantIds: string[] = []
  const createdUserIds: string[] = []

  let superAdmin: User
  let tenant: Tenant
  let faq: Faq
  let testimonial: Testimonial

  beforeAll(async () => {
    payload = await getPayload({ config: await config })

    superAdmin = await payload.create({
      collection: 'users',
      data: {
        email: `pb-super-${randomUUID()}@example.com`,
        password: 'test-password-123',
        roles: ['super-admin'],
      },
      overrideAccess: true,
    })
    createdUserIds.push(superAdmin.id)

    const suffix = randomUUID().slice(0, 6)
    tenant = await payload.create({
      collection: 'tenants',
      data: {
        domain: `blocks-${suffix}.example.com`,
        name: `Blocks Tenant ${suffix}`,
        slug: `blocks-${suffix}`,
      },
      overrideAccess: false,
      user: superAdmin,
    })
    createdTenantIds.push(tenant.id)

    faq = await payload.create({
      collection: 'faqs',
      data: {
        answer: lexicalParagraph('Placeholder blocks can be replaced incrementally.'),
        question: 'How do placeholder blocks work?',
        tenant: tenant.id,
      },
      overrideAccess: false,
      user: superAdmin,
    })
    createdFaqIds.push(faq.id)

    testimonial = await payload.create({
      collection: 'testimonials',
      data: {
        authorName: 'Jordan Lee',
        quote: 'Every required section is available right in the builder.',
        rating: 5,
        tenant: tenant.id,
      },
      overrideAccess: false,
      user: superAdmin,
    })
    createdTestimonialIds.push(testimonial.id)
  })

  afterAll(async () => {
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

  it('registers all 26 required blocks with exact labels on Pages.layout (29 total)', () => {
    const pagesConfig = payload.collections.pages.config
    const layoutBlocks = findLayoutBlocks(pagesConfig.fields)
    const bySlug = new Map(layoutBlocks.map((block) => [block.slug, block]))

    expect(layoutBlocks).toHaveLength(29)

    for (const required of REQUIRED_BLOCKS) {
      const block = bySlug.get(required.slug)
      expect(block, `Missing block slug "${required.slug}"`).toBeDefined()
      expect(block?.labels?.singular).toBe(required.label)
    }

    // Existing non-conflicting blocks remain registered
    expect(bySlug.has('content')).toBe(true)
    expect(bySlug.has('features')).toBe(true)
    expect(bySlug.has('mediaBlock')).toBe(true)
  })

  it('creates, reads, and renders a page containing all 26 required blocks', async () => {
    const layout: NonNullable<Page['layout']> = [
      { blockType: 'hero', heading: 'Hero Heading' },
      { blockType: 'callToAction', heading: 'CTA Heading' },
      { blockType: 'testimonial', heading: 'Single Testimonial' },
      {
        blockType: 'testimonialsSection',
        heading: 'All Testimonials',
        testimonials: [testimonial.id],
      },
      { blockType: 'testimonialsFeatured', heading: 'Featured Testimonials' },
      { blockType: 'faqSection', faqs: [faq.id], heading: 'FAQs Heading' },
      { blockType: 'about', heading: 'About Us' },
      { blockType: 'values', heading: 'Our Values' },
      { blockType: 'process', heading: 'Our Process' },
      { blockType: 'contactSection', heading: 'Contact Us' },
      { blockType: 'gallery', heading: 'Gallery' },
      { blockType: 'galleryFeatured', heading: 'Featured Gallery' },
      { blockType: 'caseStudies', heading: 'Case Studies' },
      { blockType: 'caseStudyDetails', heading: 'Case Study Details' },
      { blockType: 'caseStudiesFeatured', heading: 'Featured Case Studies' },
      { blockType: 'services', heading: 'Services' },
      { blockType: 'serviceDetails', heading: 'Service Details' },
      { blockType: 'servicesFeatured', heading: 'Featured Services' },
      { blockType: 'featuredGalleryItems', heading: 'Featured Gallery Items' },
      { blockType: 'newsletter', heading: 'Newsletter Signup' },
      { blockType: 'blogPosts', heading: 'Blog Posts' },
      { blockType: 'blogPostsFeatured', heading: 'Featured Blog Posts' },
      { blockType: 'blogPostDetails', heading: 'Blog Post Details' },
      { blockType: 'termsAndConditions', heading: 'Terms & Conditions' },
      { blockType: 'privacyPolicy', heading: 'Privacy Policy' },
      { blockType: 'cookiePolicy', heading: 'Cookie Policy' },
    ]

    const createdPage = await payload.create({
      collection: 'pages',
      data: {
        _status: 'published',
        layout,
        slug: `all-blocks-${randomUUID().slice(0, 6)}`,
        tenant: tenant.id,
        title: 'All 26 Blocks Page',
      },
      overrideAccess: false,
      user: superAdmin,
    })
    createdPageIds.push(createdPage.id)

    const fetchedPage = await payload.findByID({
      collection: 'pages',
      depth: 2,
      id: createdPage.id,
      overrideAccess: false,
      user: superAdmin,
    })

    expect(fetchedPage.layout).toHaveLength(REQUIRED_BLOCKS.length)
    expect(fetchedPage.layout?.map((block) => block.blockType)).toEqual(
      REQUIRED_BLOCKS.map((block) => block.slug),
    )

    const { container } = render(React.createElement(RenderBlocks, { blocks: fetchedPage.layout }))
    const renderedSections = container.querySelectorAll('section[data-block-type]')
    expect(renderedSections).toHaveLength(REQUIRED_BLOCKS.length)

    for (const required of REQUIRED_BLOCKS) {
      const section = container.querySelector(`section[data-block-type="${required.slug}"]`)
      expect(section, `Rendered section missing for "${required.slug}"`).not.toBeNull()
      expect(section?.textContent).toContain(required.label)
    }
  })
})
