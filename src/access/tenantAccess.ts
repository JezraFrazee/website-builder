import type { Access, AccessArgs, CollectionConfig } from 'payload'

import type { User } from '@/payload-types'

import { isSuperAdmin } from './isSuperAdmin'

type TenantRole = NonNullable<User['tenants']>[number]['roles'][number]

const extractTenantId = (tenant: unknown): number | string | null => {
  if (typeof tenant === 'number' || typeof tenant === 'string') {
    return tenant
  }
  if (tenant && typeof tenant === 'object' && 'id' in tenant) {
    const id = (tenant as { id?: unknown }).id
    if (typeof id === 'number' || typeof id === 'string') {
      return id
    }
  }
  return null
}

export const getUserTenantIdsByRole = (
  user: User | null | undefined,
  allowedRoles: readonly TenantRole[],
): (number | string)[] => {
  if (!user?.tenants) return []

  const tenantIds: (number | string)[] = []
  for (const row of user.tenants) {
    const hasRole = row.roles?.some((role) => allowedRoles.includes(role))
    if (!hasRole) continue

    const id = extractTenantId(row.tenant)
    if (id !== null) {
      tenantIds.push(id)
    }
  }
  return tenantIds
}

export const canCreateForTenantRole = (allowedRoles: readonly TenantRole[]): Access => {
  return ({ data, req }: AccessArgs) => {
    const user = req.user as User | null | undefined
    if (!user) return false
    if (isSuperAdmin(user)) return true

    const tenantIds = getUserTenantIdsByRole(user, allowedRoles)
    if (tenantIds.length === 0) return false

    const targetTenantId = extractTenantId(data?.tenant)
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

    const tenantIds = getUserTenantIdsByRole(user, allowedRoles)
    if (tenantIds.length === 0) return false

    const targetTenantId = extractTenantId(data?.tenant)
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
  create: canCreateForTenantRole(['tenant-admin', 'tenant-editor']),
  delete: hasTenantRoleAccess(['tenant-admin']),
  read: () => true,
  update: hasTenantRoleAccess(['tenant-admin', 'tenant-editor']),
}
