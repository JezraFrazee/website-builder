import type { Block } from 'payload'

import { createPlaceholderBlock } from './createPlaceholderBlock'

export const PrivacyPolicy: Block = createPlaceholderBlock({
  interfaceName: 'PrivacyPolicyBlock',
  plural: 'Privacy policies',
  singular: 'Privacy policy',
  slug: 'privacyPolicy',
})
