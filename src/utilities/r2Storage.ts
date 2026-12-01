import type { S3StorageOptions } from '@payloadcms/storage-s3'
import type { NextConfig } from 'next'

type RemotePattern = Exclude<
  NonNullable<NonNullable<NextConfig['images']>['remotePatterns']>[number],
  URL
>

export type R2StorageEnv = {
  [key: string]: string | undefined
  R2_ACCESS_KEY_ID?: string
  R2_ACCOUNT_ID?: string
  R2_BUCKET?: string
  R2_ENDPOINT?: string
  R2_PUBLIC_URL?: string
  R2_SECRET_ACCESS_KEY?: string
}

const trimEnv = (value?: string): string | undefined => {
  const trimmed = value?.trim()
  return trimmed ? trimmed : undefined
}

const stripTrailingSlashes = (value: string): string => value.replace(/\/+$/, '')

export const resolveR2Endpoint = (env: R2StorageEnv = process.env): string | undefined => {
  const explicitEndpoint = trimEnv(env.R2_ENDPOINT)
  if (explicitEndpoint) {
    return stripTrailingSlashes(explicitEndpoint)
  }

  const accountId = trimEnv(env.R2_ACCOUNT_ID)
  if (accountId) {
    return `https://${accountId}.r2.cloudflarestorage.com`
  }

  return undefined
}

export const buildR2StorageOptions = (env: R2StorageEnv = process.env): S3StorageOptions => {
  const bucket = trimEnv(env.R2_BUCKET)
  const endpoint = resolveR2Endpoint(env)
  const accessKeyId = trimEnv(env.R2_ACCESS_KEY_ID)
  const secretAccessKey = trimEnv(env.R2_SECRET_ACCESS_KEY)
  const publicUrl = trimEnv(env.R2_PUBLIC_URL)
  const normalizedPublicUrl = publicUrl ? stripTrailingSlashes(publicUrl) : undefined

  const enabled = Boolean(bucket && endpoint && accessKeyId && secretAccessKey)

  const mediaCollection: NonNullable<S3StorageOptions['collections']['media']> = normalizedPublicUrl
    ? {
        generateFileURL: ({ filename, prefix }) => {
          const normalizedPrefix = prefix?.replace(/^\/+|\/+$/g, '')
          return `${normalizedPublicUrl}/${normalizedPrefix ? `${normalizedPrefix}/` : ''}${filename}`
        },
      }
    : true

  return {
    bucket: bucket ?? '',
    collections: {
      media: mediaCollection,
    },
    config: {
      credentials: {
        accessKeyId: accessKeyId ?? '',
        secretAccessKey: secretAccessKey ?? '',
      },
      endpoint,
      region: 'auto',
    },
    enabled,
  }
}

export const getR2RemotePatterns = (env: R2StorageEnv = process.env): RemotePattern[] => {
  const publicUrl = trimEnv(env.R2_PUBLIC_URL)
  if (!publicUrl) {
    return []
  }

  try {
    const parsed = new URL(publicUrl)
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return []
    }

    const basePath = stripTrailingSlashes(parsed.pathname)
    const pattern: RemotePattern = {
      hostname: parsed.hostname,
      pathname: basePath ? `${basePath}/**` : '/**',
      protocol: parsed.protocol === 'https:' ? 'https' : 'http',
    }

    if (parsed.port) {
      pattern.port = parsed.port
    }

    return [pattern]
  } catch {
    return []
  }
}
