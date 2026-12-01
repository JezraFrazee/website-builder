import type { Access, AccessArgs, FieldAccess } from 'payload'

import type { User } from '@/payload-types'

export const isSuperAdmin = (user?: User | null): boolean => {
  return Boolean(user?.roles?.includes('super-admin'))
}

export const isSuperAdminAccess: Access = ({ req }: AccessArgs) => {
  return isSuperAdmin(req.user)
}

export const isSuperAdminFieldAccess: FieldAccess = ({ req }) => {
  return isSuperAdmin(req.user)
}
