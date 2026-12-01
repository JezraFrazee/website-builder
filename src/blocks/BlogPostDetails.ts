import type { Block } from 'payload'

import { createPlaceholderBlock } from './createPlaceholderBlock'

export const BlogPostDetails: Block = createPlaceholderBlock({
  interfaceName: 'BlogPostDetailsBlock',
  plural: 'Blog post - details',
  singular: 'Blog post - details',
  slug: 'blogPostDetails',
})
