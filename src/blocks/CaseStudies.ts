import type { Block } from 'payload'

import { createPlaceholderBlock } from './createPlaceholderBlock'

export const CaseStudies: Block = createPlaceholderBlock({
  interfaceName: 'CaseStudiesBlock',
  plural: 'Case studies',
  singular: 'Case studies',
  slug: 'caseStudies',
})
