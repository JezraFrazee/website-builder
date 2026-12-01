import type { Block } from 'payload'

import { createPlaceholderBlock } from './createPlaceholderBlock'

export const ServiceDetails: Block = createPlaceholderBlock({
  interfaceName: 'ServiceDetailsBlock',
  plural: 'Service - details',
  singular: 'Service - details',
  slug: 'serviceDetails',
})
