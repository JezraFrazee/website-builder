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
      name: 'extraLinks',
      type: 'array',
      admin: {
        description:
          'Optional external or custom links appended after auto-generated navigation links. Internal page links are auto-generated from Pages (navLocations).',
      },
      fields: createLinkFields({ required: true }),
      label: 'Extra Links',
      labels: {
        plural: 'Extra Links',
        singular: 'Extra Link',
      },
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
