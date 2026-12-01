import type {
  Access,
  AccessArgs,
  CollectionBeforeValidateHook,
  CollectionConfig,
  Where,
} from 'payload'
import { ValidationError } from 'payload'

import type { User } from '@/payload-types'

import { isSuperAdmin } from './isSuperAdmin'

export type TenantRole = NonNullable<User['tenants']>[number]['roles'][number]

const WRITABLE_TENANT_ROLES: readonly TenantRole[] = ['tenant-admin', 'tenant-editor']

export const extractTenantID = (value: unknown): number | string | null => {
  if (typeof value === 'number' || typeof value === 'string') return value
  if (value && typeof value === 'object' && 'id' in value) {
    const id = (value as { id?: unknown }).id
    if (typeof id === 'number' || typeof id === 'string') return id
  }
  return null
}

export const getUserTenantIDsByRole = (
  user?: User | null,
  roles?: readonly TenantRole[],
): (number | string)[] => {
  if (!user?.tenants?.length) return []

  const tenantIDs: (number | string)[] = []

  for (const row of user.tenants) {
    const tenantID = extractTenantID(row.tenant)
    if (tenantID == null) continue

    if (!roles || row.roles?.some((role) => roles.includes(role))) {
      tenantIDs.push(tenantID)
    }
  }

  return tenantIDs
}

export const getUserTenantIdsByRole = (
  user: User | null | undefined,
  allowedRoles: readonly TenantRole[],
): (number | string)[] => getUserTenantIDsByRole(user, allowedRoles)

export const canCreateForTenantRole = (allowedRoles: readonly TenantRole[]): Access => {
  return ({ data, req }: AccessArgs) => {
    const user = req.user as User | null | undefined
    if (!user) return false
    if (isSuperAdmin(user)) return true

    const tenantIds = getUserTenantIDsByRole(user, allowedRoles)
    if (tenantIds.length === 0) return false

    const targetTenantId = extractTenantID(data?.tenant)
    if (targetTenantId !== null) {
      return tenantIds.some((id) => String(id) === String(targetTenantId))
    }

    return true
  }
}

export const hasTenantRoleAccess = (allowedRoles: readonly TenantRole[]): Access => {
  return ({ data, req }: AccessArgs) => {
    const user = req.user as User | null | undefined
    if (!user) return false
    if (isSuperAdmin(user)) return true

    const tenantIds = getUserTenantIDsByRole(user, allowedRoles)
    if (tenantIds.length === 0) return false

    const targetTenantId = extractTenantID(data?.tenant)
    if (targetTenantId !== null && !tenantIds.some((id) => String(id) === String(targetTenantId))) {
      return false
    }

    return {
      tenant: {
        in: tenantIds,
      },
    }
  }
}

export const tenantGlobalAccess: NonNullable<CollectionConfig['access']> = {
  create: canCreateForTenantRole(WRITABLE_TENANT_ROLES),
  delete: hasTenantRoleAccess(['tenant-admin']),
  read: () => true,
  update: hasTenantRoleAccess(WRITABLE_TENANT_ROLES),
}

export const canCreateTenantContent: Access = canCreateForTenantRole(WRITABLE_TENANT_ROLES)

export const canMutateTenantContent: Access = hasTenantRoleAccess(WRITABLE_TENANT_ROLES)

export const canReadPublishedOrAuthenticated = (publishedWhere: Where): Access => {
  return ({ req }) => {
    if (req.user) return true
    return publishedWhere
  }
}

export const canReadPublicOrTenantScoped: Access = () => true

export const canReadTenantVersions: Access = ({ req }) => Boolean(req.user)

// Guard cross-tenant writes when a user has editor/admin on one tenant and viewer on another.
export const enforceTenantWriteRole: CollectionBeforeValidateHook = ({
  collection,
  data,
  originalDoc,
  req,
}) => {
  if (!req.user || isSuperAdmin(req.user) || !data) return data

  const targetTenantID = extractTenantID(data.tenant ?? originalDoc?.tenant)
  if (targetTenantID == null) return data

  const writableTenantIDs = getUserTenantIDsByRole(req.user, WRITABLE_TENANT_ROLES)
  if (!writableTenantIDs.some((id) => String(id) === String(targetTenantID))) {
    throw new ValidationError(
      {
        collection: collection.slug,
        errors: [
          {
            message: 'You do not have write permissions for the selected tenant.',
            path: 'tenant',
          },
        ],
      },
      req.t,
    )
  }

  return data
}
