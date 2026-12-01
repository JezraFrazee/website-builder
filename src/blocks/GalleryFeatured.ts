import type { Block } from 'payload'

import { createPlaceholderBlock } from './createPlaceholderBlock'

export const GalleryFeatured: Block = createPlaceholderBlock({
  interfaceName: 'GalleryFeaturedBlock',
  plural: 'Gallery - featured',
  singular: 'Gallery - featured',
  slug: 'galleryFeatured',
})
