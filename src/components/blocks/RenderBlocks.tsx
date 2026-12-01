import React from 'react'

import type { Page } from '@/payload-types'

import {
  AboutSection,
  BlogPostDetailsSection,
  BlogPostsFeaturedSection,
  BlogPostsSection,
  CaseStudiesFeaturedSection,
  CaseStudiesSection,
  CaseStudyDetailsSection,
  ContactSection,
  ContentSection,
  CookiePolicySection,
  CTASection,
  FAQsSection,
  FeaturedGalleryItemsSection,
  FeaturesSection,
  GalleryFeaturedSection,
  GallerySection,
  HeroSection,
  MediaSection,
  NewsletterSection,
  PrivacyPolicySection,
  ProcessSection,
  ServiceDetailsSection,
  ServicesFeaturedSection,
  ServicesSection,
  TermsAndConditionsSection,
  TestimonialSection,
  TestimonialsFeaturedSection,
  TestimonialsSection,
  ValuesSection,
} from './sections'

export type PageBlock = NonNullable<Page['layout']>[number]

export type RenderBlocksProps = {
  blocks?: Page['layout']
}

const renderBlock = (block: PageBlock, index: number): React.ReactNode => {
  const key = block.id ?? `${block.blockType}-${index}`

  switch (block.blockType) {
    case 'hero':
      return <HeroSection key={key} {...block} />
    case 'callToAction':
      return <CTASection key={key} {...block} />
    case 'testimonial':
      return <TestimonialSection key={key} {...block} />
    case 'testimonialsSection':
      return <TestimonialsSection key={key} {...block} />
    case 'testimonialsFeatured':
      return <TestimonialsFeaturedSection key={key} {...block} />
    case 'faqSection':
      return <FAQsSection key={key} {...block} />
    case 'about':
      return <AboutSection key={key} {...block} />
    case 'values':
      return <ValuesSection key={key} {...block} />
    case 'process':
      return <ProcessSection key={key} {...block} />
    case 'contactSection':
      return <ContactSection key={key} {...block} />
    case 'gallery':
      return <GallerySection key={key} {...block} />
    case 'galleryFeatured':
      return <GalleryFeaturedSection key={key} {...block} />
    case 'caseStudies':
      return <CaseStudiesSection key={key} {...block} />
    case 'caseStudyDetails':
      return <CaseStudyDetailsSection key={key} {...block} />
    case 'caseStudiesFeatured':
      return <CaseStudiesFeaturedSection key={key} {...block} />
    case 'services':
      return <ServicesSection key={key} {...block} />
    case 'serviceDetails':
      return <ServiceDetailsSection key={key} {...block} />
    case 'servicesFeatured':
      return <ServicesFeaturedSection key={key} {...block} />
    case 'featuredGalleryItems':
      return <FeaturedGalleryItemsSection key={key} {...block} />
    case 'newsletter':
      return <NewsletterSection key={key} {...block} />
    case 'blogPosts':
      return <BlogPostsSection key={key} {...block} />
    case 'blogPostsFeatured':
      return <BlogPostsFeaturedSection key={key} {...block} />
    case 'blogPostDetails':
      return <BlogPostDetailsSection key={key} {...block} />
    case 'termsAndConditions':
      return <TermsAndConditionsSection key={key} {...block} />
    case 'privacyPolicy':
      return <PrivacyPolicySection key={key} {...block} />
    case 'cookiePolicy':
      return <CookiePolicySection key={key} {...block} />
    case 'content':
      return <ContentSection key={key} {...block} />
    case 'features':
      return <FeaturesSection key={key} {...block} />
    case 'mediaBlock':
      return <MediaSection key={key} {...block} />
    default: {
      const _exhaustive: never = block
      return _exhaustive
    }
  }
}

export const RenderBlocks: React.FC<RenderBlocksProps> = ({ blocks }) => {
  if (!blocks || blocks.length === 0) {
    return null
  }

  return <div className="page-blocks">{blocks.map(renderBlock)}</div>
}
