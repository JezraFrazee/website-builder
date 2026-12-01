import type { Block } from 'payload'

import { createPlaceholderBlock } from './createPlaceholderBlock'

export const CookiePolicy: Block = createPlaceholderBlock({
  interfaceName: 'CookiePolicyBlock',
  plural: 'Cookie policies',
  singular: 'Cookie policy',
  slug: 'cookiePolicy',
})
