import type { Block } from 'payload'

import { createPlaceholderBlock } from './createPlaceholderBlock'

export const Services: Block = createPlaceholderBlock({
  interfaceName: 'ServicesBlock',
  plural: 'Services',
  singular: 'Services',
  slug: 'services',
})
