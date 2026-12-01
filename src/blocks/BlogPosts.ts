import type { Block } from 'payload'

import { createPlaceholderBlock } from './createPlaceholderBlock'

export const BlogPosts: Block = createPlaceholderBlock({
  interfaceName: 'BlogPostsBlock',
  plural: 'Blog posts',
  singular: 'Blog posts',
  slug: 'blogPosts',
})
