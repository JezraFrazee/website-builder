import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'
import path from 'path'
import { fileURLToPath } from 'url'

import { getAllowedOrigins } from './src/utilities/serverURL'

const __filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(__filename)

type RemotePattern = NonNullable<NonNullable<NextConfig['images']>['remotePatterns']>[number]

const getRemoteImagePatterns = (): RemotePattern[] => {
  const candidates = [...getAllowedOrigins(), process.env.R2_PUBLIC_URL].filter(
    (value): value is string => Boolean(value),
  )

  const seen = new Set<string>()
  const patterns: RemotePattern[] = []

  for (const candidate of candidates) {
    try {
      const trimmed = candidate.trim()
      const hasScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(trimmed)
      const parsed = new URL(hasScheme ? trimmed : `https://${trimmed}`)
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        continue
      }
      const protocol = parsed.protocol === 'http:' ? 'http' : 'https'
      const key = `${protocol}://${parsed.hostname}:${parsed.port}`
      if (seen.has(key)) {
        continue
      }
      seen.add(key)
      patterns.push({
        hostname: parsed.hostname,
        ...(parsed.port ? { port: parsed.port } : {}),
        protocol,
      })
    } catch {
      // Ignore malformed URLs
    }
  }

  return patterns
}

const nextConfig: NextConfig = {
  images: {
    localPatterns: [
      {
        pathname: '/api/media/file/**',
      },
    ],
    remotePatterns: getRemoteImagePatterns(),
  },
  webpack: (webpackConfig) => {
    webpackConfig.resolve.extensionAlias = {
      '.cjs': ['.cts', '.cjs'],
      '.js': ['.ts', '.tsx', '.js', '.jsx'],
      '.mjs': ['.mts', '.mjs'],
    }

    return webpackConfig
  },
  turbopack: {
    root: path.resolve(dirname),
  },
}

export default withPayload(nextConfig, { devBundleServerPackages: false })
