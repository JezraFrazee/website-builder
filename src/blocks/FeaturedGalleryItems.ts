import type { Block } from 'payload'

import { createPlaceholderBlock } from './createPlaceholderBlock'

export const FeaturedGalleryItems: Block = createPlaceholderBlock({
  interfaceName: 'FeaturedGalleryItemsBlock',
  plural: 'Featured Gallery Items',
  singular: 'Featured Gallery Items',
  slug: 'featuredGalleryItems',
})
