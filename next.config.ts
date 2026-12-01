import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'
import path from 'path'
import { fileURLToPath } from 'url'

import { getR2RemotePatterns } from './src/utilities/r2Storage'
import { getAllowedOrigins } from './src/utilities/serverURL'

const __filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(__filename)

type RemotePattern = Exclude<
  NonNullable<NonNullable<NextConfig['images']>['remotePatterns']>[number],
  URL
>

const getRemoteImagePatterns = (): RemotePattern[] => {
  const seen = new Set<string>()
  const patterns: RemotePattern[] = []

  const addPattern = (pattern: RemotePattern) => {
    const key = `${pattern.protocol ?? ''}://${pattern.hostname}:${pattern.port ?? ''}${pattern.pathname ?? ''}`
    if (seen.has(key)) {
      return
    }
    seen.add(key)
    patterns.push(pattern)
  }

  for (const origin of getAllowedOrigins()) {
    try {
      const parsed = new URL(origin)
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        continue
      }
      addPattern({
        hostname: parsed.hostname,
        ...(parsed.port ? { port: parsed.port } : {}),
        protocol: parsed.protocol === 'http:' ? 'http' : 'https',
      })
    } catch {
      // Ignore malformed URLs
    }
  }

  for (const pattern of getR2RemotePatterns()) {
    addPattern(pattern)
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
