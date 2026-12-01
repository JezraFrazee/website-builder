import type { Block } from 'payload'

import { createPlaceholderBlock } from './createPlaceholderBlock'

export const Values: Block = createPlaceholderBlock({
  interfaceName: 'ValuesBlock',
  plural: 'Values Sections',
  singular: 'Values',
  slug: 'values',
})
