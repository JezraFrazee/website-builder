import type { CollectionConfig } from 'payload'

import {
  canCreateTenantContent,
  canMutateTenantContent,
  canReadPublicOrTenantScoped,
  enforceTenantWriteRole,
} from '@/access/tenantAccess'

export const Testimonials: CollectionConfig = {
  slug: 'testimonials',
  orderable: true,
  access: {
    create: canCreateTenantContent,
    delete: canMutateTenantContent,
    read: canReadPublicOrTenantScoped,
    update: canMutateTenantContent,
  },
  admin: {
    defaultColumns: ['authorName', 'company', 'rating', 'updatedAt'],
    group: 'Website',
    useAsTitle: 'authorName',
  },
  hooks: {
    beforeValidate: [enforceTenantWriteRole],
  },
  fields: [
    {
      name: 'quote',
      type: 'textarea',
      required: true,
    },
    {
      name: 'authorName',
      type: 'text',
      required: true,
    },
    {
      type: 'row',
      fields: [
        {
          name: 'authorRole',
          type: 'text',
          admin: {
            width: '50%',
          },
        },
        {
          name: 'company',
          type: 'text',
          admin: {
            width: '50%',
          },
        },
      ],
    },
    {
      name: 'avatar',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'rating',
      type: 'number',
      admin: {
        position: 'sidebar',
        step: 1,
      },
      defaultValue: 5,
      max: 5,
      min: 1,
    },
  ],
}
