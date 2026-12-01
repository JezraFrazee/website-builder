import type { CollectionConfig } from 'payload'

import { isSuperAdmin, isSuperAdminAccess, isSuperAdminFieldAccess } from '../access/isSuperAdmin'

export const Users: CollectionConfig = {
  slug: 'users',
  access: {
    create: isSuperAdminAccess,
    delete: isSuperAdminAccess,
    read: ({ req }) => Boolean(req.user),
    update: ({ req }) => {
      if (!req.user) return false
      if (isSuperAdmin(req.user)) return true
      return {
        id: {
          equals: req.user.id,
        },
      }
    },
  },
  admin: {
    defaultColumns: ['email', 'roles', 'tenants', 'updatedAt'],
    useAsTitle: 'email',
  },
  auth: {
    useAPIKey: true,
  },
  fields: [
    {
      name: 'roles',
      type: 'select',
      access: {
        create: isSuperAdminFieldAccess,
        update: isSuperAdminFieldAccess,
      },
      admin: {
        position: 'sidebar',
      },
      defaultValue: async ({ req }) => {
        if (!req?.payload) return ['user']
        const { totalDocs } = await req.payload.count({
          collection: 'users',
          overrideAccess: true,
          req,
        })
        return totalDocs === 0 ? ['super-admin'] : ['user']
      },
      hasMany: true,
      options: [
        {
          label: 'Super Admin',
          value: 'super-admin',
        },
        {
          label: 'User',
          value: 'user',
        },
      ],
      saveToJWT: true,
    },
  ],
  versions: false,
}
