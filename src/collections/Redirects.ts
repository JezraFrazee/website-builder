import type {
  CollectionConfig,
  FieldHook,
  TextFieldSingleValidation,
  Validate,
} from 'payload'

import {
  canCreateTenantContent,
  canMutateTenantContent,
  canReadPublishedOrAuthenticated,
  enforceTenantWriteRole,
} from '@/access/tenantAccess'
import { validateUniquePerTenant } from '@/utilities/tenantUnique'

const trimPath: FieldHook = ({ value }) => {
  if (typeof value !== 'string') return value
  return value.trim()
}

const validateUniqueFromPath = validateUniquePerTenant({
  collection: 'redirects',
  fieldName: 'from',
  message: 'A redirect from this path already exists for this tenant.',
})

const validateFromPath: TextFieldSingleValidation = async (value, args) => {
  if (typeof value !== 'string' || !/^\/\S*$/.test(value)) {
    return 'Source path must start with "/" and contain no spaces.'
  }
  return validateUniqueFromPath(value, args)
}

const validateTargetReference: Validate<unknown, unknown, { type?: string }> = (
  value,
  { siblingData },
) => {
  if (siblingData?.type === 'reference' && !value) {
    return 'Please select a target page.'
  }
  return true
}

const validateCustomURL: TextFieldSingleValidation = (value, { siblingData }) => {
  if ((siblingData as { type?: string } | undefined)?.type !== 'custom') {
    return true
  }
  if (typeof value !== 'string' || value.length === 0) {
    return 'Custom URL is required.'
  }
  if (!/^(\/|https?:\/\/)\S*$/.test(value)) {
    return 'Custom URL must start with "/", "http://", or "https://" and contain no spaces.'
  }
  return true
}

export const Redirects: CollectionConfig = {
  slug: 'redirects',
  access: {
    create: canCreateTenantContent,
    delete: canMutateTenantContent,
    read: canReadPublishedOrAuthenticated({
      isActive: {
        equals: true,
      },
    }),
    update: canMutateTenantContent,
  },
  admin: {
    defaultColumns: ['from', 'redirectType', 'isActive', 'updatedAt'],
    group: 'Website',
    useAsTitle: 'from',
  },
  hooks: {
    beforeValidate: [enforceTenantWriteRole],
  },
  indexes: [
    {
      fields: ['tenant', 'from'],
      unique: true,
    },
  ],
  fields: [
    {
      name: 'from',
      type: 'text',
      admin: {
        description: 'Source path starting with "/" (e.g. /old-page).',
      },
      hooks: {
        beforeValidate: [trimPath],
      },
      index: true,
      required: true,
      validate: validateFromPath,
    },
    {
      name: 'to',
      type: 'group',
      label: 'Destination',
      fields: [
        {
          name: 'type',
          type: 'radio',
          defaultValue: 'reference',
          options: [
            { label: 'Internal Page', value: 'reference' },
            { label: 'Custom URL', value: 'custom' },
          ],
          required: true,
        },
        {
          name: 'reference',
          type: 'relationship',
          admin: {
            condition: (_, siblingData) => siblingData?.type === 'reference',
          },
          label: 'Target Page',
          relationTo: 'pages',
          validate: validateTargetReference,
        },
        {
          name: 'url',
          type: 'text',
          admin: {
            condition: (_, siblingData) => siblingData?.type === 'custom',
            description: 'Relative path starting with "/" or absolute http(s):// URL.',
          },
          hooks: {
            beforeValidate: [trimPath],
          },
          label: 'Custom URL',
          validate: validateCustomURL,
        },
      ],
    },
    {
      name: 'redirectType',
      type: 'select',
      admin: {
        position: 'sidebar',
      },
      defaultValue: '301',
      options: [
        { label: '301 - Permanent', value: '301' },
        { label: '302 - Temporary', value: '302' },
      ],
      required: true,
    },
    {
      name: 'isActive',
      type: 'checkbox',
      admin: {
        position: 'sidebar',
      },
      defaultValue: true,
      index: true,
    },
  ],
}
