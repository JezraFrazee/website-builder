import type { Block } from 'payload'

import { createPlaceholderBlock } from './createPlaceholderBlock'

export const Testimonial: Block = createPlaceholderBlock({
  interfaceName: 'TestimonialBlock',
  plural: 'Testimonial Blocks',
  singular: 'Testimonial',
  slug: 'testimonial',
})
