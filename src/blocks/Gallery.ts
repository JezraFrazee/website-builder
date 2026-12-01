import type { Block } from 'payload'

import { createPlaceholderBlock } from './createPlaceholderBlock'

export const Gallery: Block = createPlaceholderBlock({
  interfaceName: 'GalleryBlock',
  plural: 'Galleries',
  singular: 'Gallery',
  slug: 'gallery',
})
