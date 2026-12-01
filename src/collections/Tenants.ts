import type {
  CollectionBeforeDeleteHook,
  CollectionConfig,
  FieldHook,
  TextFieldSingleValidation,
} from 'payload'

import { isSuperAdminAccess } from '../access/isSuperAdmin'

const normalizeDomain: FieldHook = ({ value }) => {
  if (typeof value !== 'string') return value
  const trimmed = value.trim().toLowerCase()
  return trimmed.length > 0 ? trimmed : null
}

// MongoDB sparse unique indexes still index explicit null values, so enforce
// uniqueness for non-empty domains in validation while keeping domain indexed.
const validateUniqueDomain: TextFieldSingleValidation = async (value, { id, req }) => {
  if (typeof value !== 'string' || value.length === 0) return true
  if (!req?.payload) return true

  const existing = await req.payload.find({
    collection: 'tenants',
    depth: 0,
    limit: 1,
    overrideAccess: true,
    pagination: false,
    req,
    where: {
      and: [
        {
          domain: {
            equals: value,
          },
        },
        ...(id != null
          ? [
              {
                id: {
                  not_equals: id,
                },
              },
            ]
          : []),
      ],
    },
  })

  if (existing.docs.length > 0) {
    return 'A tenant with this domain already exists.'
  }

  return true
}

// Detach deleted tenants from users so no dangling tenant references remain.
const removeDeletedTenantFromUsers: CollectionBeforeDeleteHook = async ({ id, req }) => {
  const usersWithTenant = await req.payload.find({
    collection: 'users',
    depth: 0,
    limit: 0,
    overrideAccess: true,
    req,
    where: {
      'tenants.tenant': {
        equals: id,
      },
    },
  })

  for (const user of usersWithTenant.docs) {
    const remainingTenants = (user.tenants ?? []).filter((row) => {
      const tenantId = row.tenant && typeof row.tenant === 'object' ? row.tenant.id : row.tenant
      return String(tenantId) !== String(id)
    })

    await req.payload.update({
      collection: 'users',
      data: {
        tenants: remainingTenants,
      },
      id: user.id,
      overrideAccess: true,
      req,
    })
  }
}

const deleteTenantScopedDocs: CollectionBeforeDeleteHook = async ({ id, req }) => {
  for (const collection of req.payload.config.collections) {
    const hasTenantField = collection.fields.some(
      (field) =>
        'name' in field &&
        field.name === 'tenant' &&
        field.type === 'relationship' &&
        field.relationTo === 'tenants',
    )
    if (!hasTenantField) continue

    await req.payload.delete({
      collection: collection.slug,
      overrideAccess: true,
      req,
      where: {
        tenant: {
          equals: id,
        },
      },
    })
  }
}

export const Tenants: CollectionConfig = {
  slug: 'tenants',
  access: {
    create: isSuperAdminAccess,
    delete: isSuperAdminAccess,
    read: () => true,
    update: isSuperAdminAccess,
  },
  admin: {
    defaultColumns: ['name', 'slug', 'domain', 'updatedAt'],
    useAsTitle: 'name',
  },
  hooks: {
    beforeDelete: [removeDeletedTenantFromUsers, deleteTenantScopedDocs],
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
    },
    {
      name: 'slug',
      type: 'slug',
      admin: {
        description: 'Used for URL paths and tenant identification.',
      },
      useAsSlug: 'name',
    },
    {
      name: 'domain',
      type: 'text',
      admin: {
        description: 'Primary domain for this site (e.g. example.com).',
      },
      hooks: {
        beforeValidate: [normalizeDomain],
      },
      index: true,
      validate: validateUniqueDomain,
    },
    {
      name: 'domains',
      type: 'array',
      admin: {
        description: 'Additional or alias domains that resolve to this tenant.',
      },
      fields: [
        {
          name: 'domain',
          type: 'text',
          hooks: {
            beforeValidate: [normalizeDomain],
          },
          required: true,
        },
      ],
    },
  ],
}
