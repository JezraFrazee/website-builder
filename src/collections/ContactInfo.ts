import type { CollectionConfig } from 'payload'

import { tenantGlobalAccess } from '../access/tenantAccess'
import { createSocialLinksField } from '../fields/siteGlobalFields'

export const ContactInfo: CollectionConfig = {
  slug: 'contact-info',
  access: tenantGlobalAccess,
  admin: {
    group: 'Site Globals',
    useAsTitle: 'businessName',
  },
  fields: [
    {
      name: 'businessName',
      type: 'text',
    },
    {
      type: 'row',
      fields: [
        {
          name: 'email',
          type: 'email',
        },
        {
          name: 'phone',
          type: 'text',
        },
      ],
    },
    {
      name: 'address',
      type: 'group',
      fields: [
        {
          name: 'street',
          type: 'text',
        },
        {
          type: 'row',
          fields: [
            {
              name: 'city',
              type: 'text',
            },
            {
              name: 'state',
              type: 'text',
            },
          ],
        },
        {
          type: 'row',
          fields: [
            {
              name: 'postalCode',
              type: 'text',
            },
            {
              name: 'country',
              type: 'text',
            },
          ],
        },
      ],
    },
    {
      name: 'businessHours',
      type: 'array',
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'days',
              type: 'text',
              admin: {
                placeholder: 'e.g. Mon - Fri',
              },
              required: true,
            },
            {
              name: 'hours',
              type: 'text',
              admin: {
                placeholder: 'e.g. 9:00 AM - 5:00 PM',
              },
              required: true,
            },
          ],
        },
      ],
    },
    createSocialLinksField(),
    {
      name: 'mapUrl',
      type: 'text',
      admin: {
        placeholder: 'https://maps.google.com/...',
      },
    },
  ],
  labels: {
    plural: 'Contact Info',
    singular: 'Contact Info',
  },
}
