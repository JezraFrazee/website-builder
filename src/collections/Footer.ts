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
      name: 'extraLinks',
      type: 'array',
      admin: {
        description:
          'Optional external or custom links appended after auto-generated navigation links. Internal page links are auto-generated from Pages (navLocations).',
      },
      fields: [
        ...createLinkFields({ required: true }),
        {
          name: 'location',
          type: 'select',
          admin: {
            description: 'Which footer link group this extra link is appended to.',
          },
          defaultValue: 'footer-main',
          options: [
            { label: 'Footer - Main', value: 'footer-main' },
            { label: 'Footer - Legal', value: 'footer-legal' },
          ],
        },
      ],
      label: 'Extra Links',
      labels: {
        plural: 'Extra Links',
        singular: 'Extra Link',
      },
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
