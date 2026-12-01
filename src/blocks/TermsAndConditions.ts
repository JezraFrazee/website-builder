import type { Block } from 'payload'

import { createPlaceholderBlock } from './createPlaceholderBlock'

export const TermsAndConditions: Block = createPlaceholderBlock({
  interfaceName: 'TermsAndConditionsBlock',
  plural: 'Terms & conditions',
  singular: 'Terms & conditions',
  slug: 'termsAndConditions',
})
