import type { CollectionConfig, FieldHook, TextFieldSingleValidation } from 'payload'

import {
  canCreateTenantContent,
  canMutateTenantContent,
  canReadPublishedOrAuthenticated,
  canReadTenantVersions,
  enforceTenantWriteRole,
} from '@/access/tenantAccess'
import { pageBlocks } from '@/blocks'
import { formatSlug, validateUniquePerTenant } from '@/utilities/tenantUnique'

const normalizePageSlug: FieldHook = ({ data, operation, originalDoc, value }) => {
  if (typeof value === 'string' && value.trim().length > 0) {
    return formatSlug(value)
  }

  if (operation === 'create' || !originalDoc?.slug) {
    if (typeof data?.title === 'string' && data.title.trim().length > 0) {
      return formatSlug(data.title)
    }
  }

  return originalDoc?.slug ?? value
}

const validateUniqueSlug = validateUniquePerTenant({
  collection: 'pages',
  fieldName: 'slug',
  message: 'A page with this slug already exists for this tenant.',
})

const validatePageSlug: TextFieldSingleValidation = async (value, args) => {
  if (typeof value !== 'string' || value.length === 0) {
    return 'Slug is required.'
  }
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)) {
    return 'Slug may only contain lowercase letters, numbers, and hyphens.'
  }
  return validateUniqueSlug(value, args)
}

export const Pages: CollectionConfig = {
  slug: 'pages',
  orderable: true,
  access: {
    create: canCreateTenantContent,
    delete: canMutateTenantContent,
    read: canReadPublishedOrAuthenticated({
      _status: {
        equals: 'published',
      },
    }),
    readVersions: canReadTenantVersions,
    update: canMutateTenantContent,
  },
  admin: {
    defaultColumns: ['title', 'slug', 'navLocations', '_status', 'updatedAt'],
    group: 'Website',
    useAsTitle: 'title',
  },
  hooks: {
    beforeValidate: [enforceTenantWriteRole],
  },
  indexes: [
    {
      fields: ['tenant', 'slug'],
      unique: true,
    },
  ],
  versions: {
    drafts: true,
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
    },
    {
      name: 'slug',
      type: 'text',
      admin: {
        description: 'URL slug, unique per tenant. Auto-generated from title if left empty.',
        position: 'sidebar',
      },
      hooks: {
        beforeValidate: [normalizePageSlug],
      },
      index: true,
      required: true,
      validate: validatePageSlug,
    },
    {
      name: 'navLocations',
      type: 'select',
      admin: {
        description:
          'Navigation menus where this published page appears automatically (ordered by list order).',
        position: 'sidebar',
      },
      hasMany: true,
      index: true,
      label: 'Navigation Locations',
      options: [
        { label: 'Header', value: 'header' },
        { label: 'Footer - Main', value: 'footer-main' },
        { label: 'Footer - Legal', value: 'footer-legal' },
      ],
    },
    {
      name: 'navLabel',
      type: 'text',
      admin: {
        description: 'Optional label override in navigation menus. Defaults to the page title.',
        position: 'sidebar',
      },
      label: 'Navigation Label',
    },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Content',
          fields: [
            {
              name: 'layout',
              type: 'blocks',
              blocks: pageBlocks,
              labels: {
                singular: 'Section',
                plural: 'Sections',
              },
            },
          ],
        },
        {
          name: 'seo',
          label: 'SEO',
          fields: [
            {
              name: 'title',
              type: 'text',
              label: 'Meta Title',
            },
            {
              name: 'description',
              type: 'textarea',
              label: 'Meta Description',
            },
            {
              name: 'ogImage',
              type: 'upload',
              label: 'Open Graph Image',
              relationTo: 'media',
            },
          ],
        },
      ],
    },
  ],
}
