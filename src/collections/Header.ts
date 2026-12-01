import type { CollectionConfig } from 'payload'

import { tenantGlobalAccess } from '../access/tenantAccess'
import { createLinkFields } from '../fields/siteGlobalFields'

export const Header: CollectionConfig = {
  slug: 'header',
  access: tenantGlobalAccess,
  admin: {
    group: 'Site Globals',
    useAsTitle: 'logoText',
  },
  fields: [
    {
      name: 'logo',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'logoText',
      type: 'text',
    },
    {
      name: 'navItems',
      type: 'array',
      fields: createLinkFields({ required: true }),
    },
    {
      name: 'ctaButton',
      type: 'group',
      fields: createLinkFields({ required: false }),
    },
  ],
  labels: {
    plural: 'Header',
    singular: 'Header',
  },
}
