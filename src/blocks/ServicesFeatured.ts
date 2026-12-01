import type { Block } from 'payload'

import { createPlaceholderBlock } from './createPlaceholderBlock'

export const ServicesFeatured: Block = createPlaceholderBlock({
  interfaceName: 'ServicesFeaturedBlock',
  plural: 'Services - featured',
  singular: 'Services - featured',
  slug: 'servicesFeatured',
})
