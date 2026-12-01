import type { Block } from 'payload'

import { createPlaceholderBlock } from './createPlaceholderBlock'

export const TestimonialsFeatured: Block = createPlaceholderBlock({
  interfaceName: 'TestimonialsFeaturedBlock',
  plural: 'Testimonials - featured',
  singular: 'Testimonials - featured',
  slug: 'testimonialsFeatured',
})
