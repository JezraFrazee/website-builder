import type { Block } from 'payload'

import { createPlaceholderBlock } from './createPlaceholderBlock'

export const About: Block = createPlaceholderBlock({
  interfaceName: 'AboutBlock',
  plural: 'About Sections',
  singular: 'About',
  slug: 'about',
})
