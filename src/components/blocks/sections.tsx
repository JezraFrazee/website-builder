import React from 'react'

import type {
  AboutBlock,
  BlogPostDetailsBlock,
  BlogPostsBlock,
  BlogPostsFeaturedBlock,
  CallToActionBlock,
  CaseStudiesBlock,
  CaseStudiesFeaturedBlock,
  CaseStudyDetailsBlock,
  ContactSectionBlock,
  ContentBlock,
  CookiePolicyBlock,
  FAQSectionBlock,
  FeaturedGalleryItemsBlock,
  FeaturesBlock,
  GalleryBlock,
  GalleryFeaturedBlock,
  HeroBlock,
  MediaBlock,
  NewsletterBlock,
  PrivacyPolicyBlock,
  ProcessBlock,
  ServiceDetailsBlock,
  ServicesBlock,
  ServicesFeaturedBlock,
  TermsAndConditionsBlock,
  TestimonialBlock,
  TestimonialsFeaturedBlock,
  TestimonialsSectionBlock,
  ValuesBlock,
} from '@/payload-types'

import { PlaceholderBlock } from './PlaceholderBlock'

export const HeroSection: React.FC<HeroBlock> = ({
  blockName,
  eyebrow,
  heading,
  links,
  subheading,
}) => (
  <PlaceholderBlock
    blockName={blockName}
    blockType="hero"
    description={subheading}
    heading={heading}
    isPlaceholder={false}
    label="Hero"
  >
    {eyebrow ? <p className="block-section__meta">{eyebrow}</p> : null}
    {links && links.length > 0 ? (
      <div className="block-section__links">
        {links.map((link, index) => (
          <a
            key={link.id ?? index}
            href={link.url}
            rel={link.newTab ? 'noopener noreferrer' : undefined}
            target={link.newTab ? '_blank' : undefined}
          >
            {link.label}
          </a>
        ))}
      </div>
    ) : null}
  </PlaceholderBlock>
)

export const CTASection: React.FC<CallToActionBlock> = ({
  blockName,
  description,
  heading,
  links,
}) => (
  <PlaceholderBlock
    blockName={blockName}
    blockType="callToAction"
    description={description}
    heading={heading}
    isPlaceholder={false}
    label="CTA"
  >
    {links && links.length > 0 ? (
      <div className="block-section__links">
        {links.map((link, index) => (
          <a
            key={link.id ?? index}
            href={link.url}
            rel={link.newTab ? 'noopener noreferrer' : undefined}
            target={link.newTab ? '_blank' : undefined}
          >
            {link.label}
          </a>
        ))}
      </div>
    ) : null}
  </PlaceholderBlock>
)

export const TestimonialSection: React.FC<TestimonialBlock> = ({
  blockName,
  description,
  heading,
}) => (
  <PlaceholderBlock
    blockName={blockName}
    blockType="testimonial"
    description={description}
    heading={heading}
    label="Testimonial"
  />
)

export const TestimonialsSection: React.FC<TestimonialsSectionBlock> = ({
  blockName,
  description,
  heading,
  testimonials,
}) => (
  <PlaceholderBlock
    blockName={blockName}
    blockType="testimonialsSection"
    description={description}
    heading={heading}
    isPlaceholder={false}
    label="Testimonials"
  >
    {testimonials && testimonials.length > 0 ? (
      <ul className="block-section__list">
        {testimonials.map((item, index) => {
          if (typeof item === 'string') {
            return <li key={item}>Testimonial #{item}</li>
          }
          return (
            <li key={item.id ?? index}>
              <blockquote>{item.quote}</blockquote>
              <p className="block-section__meta">{item.authorName}</p>
            </li>
          )
        })}
      </ul>
    ) : null}
  </PlaceholderBlock>
)

export const TestimonialsFeaturedSection: React.FC<TestimonialsFeaturedBlock> = ({
  blockName,
  description,
  heading,
}) => (
  <PlaceholderBlock
    blockName={blockName}
    blockType="testimonialsFeatured"
    description={description}
    heading={heading}
    label="Testimonials - featured"
  />
)

export const FAQsSection: React.FC<FAQSectionBlock> = ({
  blockName,
  description,
  faqs,
  heading,
}) => (
  <PlaceholderBlock
    blockName={blockName}
    blockType="faqSection"
    description={description}
    heading={heading}
    isPlaceholder={false}
    label="FAQs"
  >
    {faqs && faqs.length > 0 ? (
      <ul className="block-section__list">
        {faqs.map((faq, index) => {
          if (typeof faq === 'string') {
            return <li key={faq}>FAQ #{faq}</li>
          }
          return <li key={faq.id ?? index}>{faq.question}</li>
        })}
      </ul>
    ) : null}
  </PlaceholderBlock>
)

export const AboutSection: React.FC<AboutBlock> = ({ blockName, description, heading }) => (
  <PlaceholderBlock
    blockName={blockName}
    blockType="about"
    description={description}
    heading={heading}
    label="About"
  />
)

export const ValuesSection: React.FC<ValuesBlock> = ({ blockName, description, heading }) => (
  <PlaceholderBlock
    blockName={blockName}
    blockType="values"
    description={description}
    heading={heading}
    label="Values"
  />
)

export const ProcessSection: React.FC<ProcessBlock> = ({ blockName, description, heading }) => (
  <PlaceholderBlock
    blockName={blockName}
    blockType="process"
    description={description}
    heading={heading}
    label="Process"
  />
)

export const ContactSection: React.FC<ContactSectionBlock> = ({
  blockName,
  description,
  heading,
  submitLabel,
}) => (
  <PlaceholderBlock
    blockName={blockName}
    blockType="contactSection"
    description={description}
    heading={heading}
    isPlaceholder={false}
    label="Contact"
  >
    {submitLabel ? <p className="block-section__meta">CTA: {submitLabel}</p> : null}
  </PlaceholderBlock>
)

export const GallerySection: React.FC<GalleryBlock> = ({ blockName, description, heading }) => (
  <PlaceholderBlock
    blockName={blockName}
    blockType="gallery"
    description={description}
    heading={heading}
    label="Gallery"
  />
)

export const GalleryFeaturedSection: React.FC<GalleryFeaturedBlock> = ({
  blockName,
  description,
  heading,
}) => (
  <PlaceholderBlock
    blockName={blockName}
    blockType="galleryFeatured"
    description={description}
    heading={heading}
    label="Gallery - featured"
  />
)

export const CaseStudiesSection: React.FC<CaseStudiesBlock> = ({
  blockName,
  description,
  heading,
}) => (
  <PlaceholderBlock
    blockName={blockName}
    blockType="caseStudies"
    description={description}
    heading={heading}
    label="Case studies"
  />
)

export const CaseStudyDetailsSection: React.FC<CaseStudyDetailsBlock> = ({
  blockName,
  description,
  heading,
}) => (
  <PlaceholderBlock
    blockName={blockName}
    blockType="caseStudyDetails"
    description={description}
    heading={heading}
    label="Case study - details"
  />
)

export const CaseStudiesFeaturedSection: React.FC<CaseStudiesFeaturedBlock> = ({
  blockName,
  description,
  heading,
}) => (
  <PlaceholderBlock
    blockName={blockName}
    blockType="caseStudiesFeatured"
    description={description}
    heading={heading}
    label="Case studies - featured"
  />
)

export const ServicesSection: React.FC<ServicesBlock> = ({ blockName, description, heading }) => (
  <PlaceholderBlock
    blockName={blockName}
    blockType="services"
    description={description}
    heading={heading}
    label="Services"
  />
)

export const ServiceDetailsSection: React.FC<ServiceDetailsBlock> = ({
  blockName,
  description,
  heading,
}) => (
  <PlaceholderBlock
    blockName={blockName}
    blockType="serviceDetails"
    description={description}
    heading={heading}
    label="Service - details"
  />
)

export const ServicesFeaturedSection: React.FC<ServicesFeaturedBlock> = ({
  blockName,
  description,
  heading,
}) => (
  <PlaceholderBlock
    blockName={blockName}
    blockType="servicesFeatured"
    description={description}
    heading={heading}
    label="Services - featured"
  />
)

export const FeaturedGalleryItemsSection: React.FC<FeaturedGalleryItemsBlock> = ({
  blockName,
  description,
  heading,
}) => (
  <PlaceholderBlock
    blockName={blockName}
    blockType="featuredGalleryItems"
    description={description}
    heading={heading}
    label="Featured Gallery Items"
  />
)

export const NewsletterSection: React.FC<NewsletterBlock> = ({
  blockName,
  description,
  heading,
}) => (
  <PlaceholderBlock
    blockName={blockName}
    blockType="newsletter"
    description={description}
    heading={heading}
    label="Newsletter"
  />
)

export const BlogPostsSection: React.FC<BlogPostsBlock> = ({ blockName, description, heading }) => (
  <PlaceholderBlock
    blockName={blockName}
    blockType="blogPosts"
    description={description}
    heading={heading}
    label="Blog posts"
  />
)

export const BlogPostsFeaturedSection: React.FC<BlogPostsFeaturedBlock> = ({
  blockName,
  description,
  heading,
}) => (
  <PlaceholderBlock
    blockName={blockName}
    blockType="blogPostsFeatured"
    description={description}
    heading={heading}
    label="Blog posts - featured"
  />
)

export const BlogPostDetailsSection: React.FC<BlogPostDetailsBlock> = ({
  blockName,
  description,
  heading,
}) => (
  <PlaceholderBlock
    blockName={blockName}
    blockType="blogPostDetails"
    description={description}
    heading={heading}
    label="Blog post - details"
  />
)

export const TermsAndConditionsSection: React.FC<TermsAndConditionsBlock> = ({
  blockName,
  description,
  heading,
}) => (
  <PlaceholderBlock
    blockName={blockName}
    blockType="termsAndConditions"
    description={description}
    heading={heading}
    label="Terms & conditions"
  />
)

export const PrivacyPolicySection: React.FC<PrivacyPolicyBlock> = ({
  blockName,
  description,
  heading,
}) => (
  <PlaceholderBlock
    blockName={blockName}
    blockType="privacyPolicy"
    description={description}
    heading={heading}
    label="Privacy policy"
  />
)

export const CookiePolicySection: React.FC<CookiePolicyBlock> = ({
  blockName,
  description,
  heading,
}) => (
  <PlaceholderBlock
    blockName={blockName}
    blockType="cookiePolicy"
    description={description}
    heading={heading}
    label="Cookie policy"
  />
)

export const ContentSection: React.FC<ContentBlock> = ({ blockName, columns }) => (
  <PlaceholderBlock
    blockName={blockName}
    blockType="content"
    description={columns ? `${columns.length} column(s)` : undefined}
    isPlaceholder={false}
    label="Content"
  />
)

export const FeaturesSection: React.FC<FeaturesBlock> = ({
  blockName,
  description,
  heading,
  items,
}) => (
  <PlaceholderBlock
    blockName={blockName}
    blockType="features"
    description={description}
    heading={heading}
    isPlaceholder={false}
    label="Features Grid"
  >
    {items && items.length > 0 ? (
      <ul className="block-section__list">
        {items.map((item, index) => (
          <li key={item.id ?? index}>
            <strong>{item.title}</strong>
            {item.description ? ` — ${item.description}` : null}
          </li>
        ))}
      </ul>
    ) : null}
  </PlaceholderBlock>
)

export const MediaSection: React.FC<MediaBlock> = ({ blockName, caption, media }) => (
  <PlaceholderBlock
    blockName={blockName}
    blockType="mediaBlock"
    description={caption ?? (typeof media === 'object' && media ? media.alt : undefined)}
    isPlaceholder={false}
    label="Media"
  />
)
