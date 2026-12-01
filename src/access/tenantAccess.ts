import type { Access, CollectionBeforeValidateHook, Where } from 'payload'
import { ValidationError } from 'payload'

import type { User } from '@/payload-types'

import { isSuperAdmin } from './isSuperAdmin'

export type TenantRole = 'tenant-admin' | 'tenant-editor' | 'tenant-viewer'

const WRITABLE_TENANT_ROLES: TenantRole[] = ['tenant-admin', 'tenant-editor']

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
  roles?: TenantRole[],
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

export const canCreateTenantContent: Access = ({ data, req }) => {
  if (!req.user) return false
  if (isSuperAdmin(req.user)) return true

  const writableTenantIDs = getUserTenantIDsByRole(req.user, WRITABLE_TENANT_ROLES)
  if (writableTenantIDs.length === 0) return false

  if (data && 'tenant' in data && data.tenant != null) {
    const submittedTenantID = extractTenantID(data.tenant)
    if (submittedTenantID == null) return false
    return writableTenantIDs.some((id) => String(id) === String(submittedTenantID))
  }

  return true
}

export const canMutateTenantContent: Access = ({ req }) => {
  if (!req.user) return false
  if (isSuperAdmin(req.user)) return true

  const writableTenantIDs = getUserTenantIDsByRole(req.user, WRITABLE_TENANT_ROLES)
  if (writableTenantIDs.length === 0) return false

  return {
    tenant: {
      in: writableTenantIDs,
    },
  }
}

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
