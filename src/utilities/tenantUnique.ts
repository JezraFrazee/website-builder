import type { CollectionSlug, PayloadRequest, TextFieldSingleValidation } from 'payload'

import { extractTenantID } from '@/access/tenantAccess'

export const formatSlug = (value: string): string =>
  value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

type UniquePerTenantArgs = {
  collection: CollectionSlug
  fieldName: string
  message: string
}

export const validateUniquePerTenant =
  ({ collection, fieldName, message }: UniquePerTenantArgs): TextFieldSingleValidation =>
  async (value, { data, id, req }) => {
    if (typeof value !== 'string' || value.length === 0) return true
    if (!req?.payload) return true

    let tenantID = extractTenantID((data as Record<string, unknown> | undefined)?.tenant)

    if (tenantID == null && id != null) {
      const current = await req.payload
        .findByID({
          collection,
          depth: 0,
          id,
          overrideAccess: true,
          req: req as PayloadRequest,
        })
        .catch(() => null)
      tenantID = extractTenantID((current as Record<string, unknown> | null)?.tenant)
    }

    if (tenantID == null) return true

    const existing = await req.payload.find({
      collection,
      depth: 0,
      limit: 1,
      overrideAccess: true,
      req: req as PayloadRequest,
      where: {
        and: [
          {
            [fieldName]: {
              equals: value,
            },
          },
          {
            tenant: {
              equals: tenantID,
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

    if (existing.totalDocs > 0) {
      return message
    }

    return true
  }
