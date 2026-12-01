import type { Block } from 'payload'

import { createPlaceholderBlock } from './createPlaceholderBlock'

export const BlogPostsFeatured: Block = createPlaceholderBlock({
  interfaceName: 'BlogPostsFeaturedBlock',
  plural: 'Blog posts - featured',
  singular: 'Blog posts - featured',
  slug: 'blogPostsFeatured',
})
