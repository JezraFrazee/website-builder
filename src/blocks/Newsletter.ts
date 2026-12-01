import type { Block } from 'payload'

import { createPlaceholderBlock } from './createPlaceholderBlock'

export const Newsletter: Block = createPlaceholderBlock({
  interfaceName: 'NewsletterBlock',
  plural: 'Newsletters',
  singular: 'Newsletter',
  slug: 'newsletter',
})
