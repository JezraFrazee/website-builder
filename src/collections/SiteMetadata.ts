import type { CollectionConfig } from 'payload'

import { tenantGlobalAccess } from '../access/tenantAccess'

export const SiteMetadata: CollectionConfig = {
  slug: 'site-metadata',
  access: tenantGlobalAccess,
  admin: {
    group: 'Site Globals',
    useAsTitle: 'siteName',
  },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'siteName',
          type: 'text',
          required: true,
        },
        {
          name: 'titleTemplate',
          type: 'text',
          admin: {
            placeholder: '%s | Site Name',
          },
        },
      ],
    },
    {
      name: 'defaultTitle',
      type: 'text',
    },
    {
      name: 'defaultDescription',
      type: 'textarea',
    },
    {
      type: 'row',
      fields: [
        {
          name: 'favicon',
          type: 'upload',
          relationTo: 'media',
        },
        {
          name: 'defaultOgImage',
          type: 'upload',
          relationTo: 'media',
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'canonicalUrl',
          type: 'text',
          admin: {
            placeholder: 'https://example.com',
          },
        },
        {
          name: 'twitterHandle',
          type: 'text',
          admin: {
            placeholder: '@example',
          },
        },
      ],
    },
    {
      name: 'analyticsId',
      type: 'text',
    },
  ],
  labels: {
    plural: 'Site Metadata',
    singular: 'Site Metadata',
  },
  typescript: {
    interface: 'SiteMetadata',
  },
}
