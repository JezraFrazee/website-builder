import type { CollectionConfig } from 'payload'

import {
  canCreateTenantContent,
  canMutateTenantContent,
  canReadPublishedOrAuthenticated,
  enforceTenantWriteRole,
} from '@/access/tenantAccess'

export const FAQs: CollectionConfig = {
  slug: 'faqs',
  access: {
    create: canCreateTenantContent,
    delete: canMutateTenantContent,
    read: canReadPublishedOrAuthenticated({
      isPublished: {
        equals: true,
      },
    }),
    update: canMutateTenantContent,
  },
  admin: {
    defaultColumns: ['question', 'category', 'sortOrder', 'isPublished', 'updatedAt'],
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
    {
      name: 'sortOrder',
      type: 'number',
      admin: {
        position: 'sidebar',
      },
      defaultValue: 0,
      index: true,
    },
    {
      name: 'isPublished',
      type: 'checkbox',
      admin: {
        position: 'sidebar',
      },
      defaultValue: true,
      index: true,
    },
  ],
}
