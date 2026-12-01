import type { CollectionConfig } from 'payload'

import {
  canCreateTenantContent,
  canMutateTenantContent,
  canReadPublicOrTenantScoped,
  enforceTenantWriteRole,
} from '@/access/tenantAccess'

export const FAQs: CollectionConfig = {
  slug: 'faqs',
  orderable: true,
  access: {
    create: canCreateTenantContent,
    delete: canMutateTenantContent,
    read: canReadPublicOrTenantScoped,
    update: canMutateTenantContent,
  },
  admin: {
    defaultColumns: ['question', 'category', 'updatedAt'],
    group: 'Website',
    useAsTitle: 'question',
  },
  hooks: {
    beforeValidate: [enforceTenantWriteRole],
  },
  labels: {
    plural: 'FAQs',
    singular: 'FAQ',
  },
  fields: [
    {
      name: 'question',
      type: 'text',
      required: true,
    },
    {
      name: 'answer',
      type: 'richText',
      required: true,
    },
    {
      name: 'category',
      type: 'text',
      admin: {
        position: 'sidebar',
      },
      index: true,
    },
  ],
}
