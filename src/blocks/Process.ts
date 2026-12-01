import type { Block } from 'payload'

import { createPlaceholderBlock } from './createPlaceholderBlock'

export const Process: Block = createPlaceholderBlock({
  interfaceName: 'ProcessBlock',
  plural: 'Process Sections',
  singular: 'Process',
  slug: 'process',
})
