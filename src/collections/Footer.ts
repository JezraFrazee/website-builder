import type { CollectionConfig } from 'payload'

import { tenantGlobalAccess } from '../access/tenantAccess'
import { createLinkFields, createSocialLinksField } from '../fields/siteGlobalFields'

export const Footer: CollectionConfig = {
  slug: 'footer',
  access: tenantGlobalAccess,
  admin: {
    group: 'Site Globals',
    useAsTitle: 'tagline',
  },
  fields: [
    {
      name: 'logo',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'tagline',
      type: 'text',
    },
    {
      name: 'columns',
      type: 'array',
      fields: [
        {
          name: 'heading',
          type: 'text',
          required: true,
        },
        {
          name: 'links',
          type: 'array',
          fields: createLinkFields({ required: true }),
        },
      ],
    },
    createSocialLinksField(),
    {
      name: 'copyrightText',
      type: 'text',
    },
  ],
  labels: {
    plural: 'Footer',
    singular: 'Footer',
  },
}
