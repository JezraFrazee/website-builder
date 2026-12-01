import type { Block } from 'payload'

import { createPlaceholderBlock } from './createPlaceholderBlock'

export const CaseStudiesFeatured: Block = createPlaceholderBlock({
  interfaceName: 'CaseStudiesFeaturedBlock',
  plural: 'Case studies - featured',
  singular: 'Case studies - featured',
  slug: 'caseStudiesFeatured',
})
