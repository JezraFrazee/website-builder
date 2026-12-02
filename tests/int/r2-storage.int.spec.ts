import type { CollectionConfig } from 'payload'
import { describe, expect, it } from 'vitest'

import config from '@/payload.config'
import {
  buildR2StorageOptions,
  getR2RemotePatterns,
  resolveR2Endpoint,
} from '@/utilities/r2Storage'

const mockCollection = { slug: 'media' } as CollectionConfig

describe('Cloudflare R2 storage configuration', () => {
  it('disables R2 storage when env vars are unset', () => {
    const options = buildR2StorageOptions({})

    expect(options.enabled).toBe(false)
    expect(options.bucket).toBe('')
    expect(options.config.region).toBe('auto')
    expect(options.config.endpoint).toBeUndefined()
    expect(options.collections.media).toBe(true)
  })

  it('remains disabled when any required credential or bucket is missing', () => {
    const baseEnv = {
      R2_ACCESS_KEY_ID: 'key-id',
      R2_ACCOUNT_ID: 'acct123',
      R2_BUCKET: 'my-media-bucket',
      R2_SECRET_ACCESS_KEY: 'secret-key',
    }

    expect(buildR2StorageOptions({ ...baseEnv, R2_BUCKET: undefined }).enabled).toBe(false)
    expect(buildR2StorageOptions({ ...baseEnv, R2_ACCOUNT_ID: undefined }).enabled).toBe(false)
    expect(buildR2StorageOptions({ ...baseEnv, R2_ACCESS_KEY_ID: undefined }).enabled).toBe(false)
    expect(buildR2StorageOptions({ ...baseEnv, R2_SECRET_ACCESS_KEY: undefined }).enabled).toBe(
      false,
    )
    expect(buildR2StorageOptions({ ...baseEnv, R2_BUCKET: '   ' }).enabled).toBe(false)
  })

  it('enables R2 storage and derives endpoint from R2_ACCOUNT_ID with region auto', () => {
    const options = buildR2StorageOptions({
      R2_ACCESS_KEY_ID: 'key-id',
      R2_ACCOUNT_ID: 'abc123def456',
      R2_BUCKET: 'site-media',
      R2_SECRET_ACCESS_KEY: 'secret-key',
    })

    expect(options.enabled).toBe(true)
    expect(options.bucket).toBe('site-media')
    expect(options.config.region).toBe('auto')
    expect(options.config.endpoint).toBe('https://abc123def456.r2.cloudflarestorage.com')
    expect(options.config.credentials).toEqual({
      accessKeyId: 'key-id',
      secretAccessKey: 'secret-key',
    })
    expect(options.collections.media).toBe(true)
  })

  it('prefers explicit R2_ENDPOINT over R2_ACCOUNT_ID and strips trailing slashes', () => {
    expect(
      resolveR2Endpoint({
        R2_ACCOUNT_ID: 'ignored-account',
        R2_ENDPOINT: 'https://custom.r2.cloudflarestorage.com/',
      }),
    ).toBe('https://custom.r2.cloudflarestorage.com')

    const options = buildR2StorageOptions({
      R2_ACCESS_KEY_ID: 'key-id',
      R2_BUCKET: 'site-media',
      R2_ENDPOINT: 'https://eu.r2.cloudflarestorage.com',
      R2_SECRET_ACCESS_KEY: 'secret-key',
    })

    expect(options.enabled).toBe(true)
    expect(options.config.endpoint).toBe('https://eu.r2.cloudflarestorage.com')
  })

  it('configures generateFileURL on media when R2_PUBLIC_URL is set', () => {
    const options = buildR2StorageOptions({
      R2_ACCESS_KEY_ID: 'key-id',
      R2_ACCOUNT_ID: 'acct123',
      R2_BUCKET: 'site-media',
      R2_PUBLIC_URL: 'https://media.example.com/',
      R2_SECRET_ACCESS_KEY: 'secret-key',
    })

    const mediaConfig = options.collections.media
    expect(typeof mediaConfig).toBe('object')
    if (typeof mediaConfig !== 'object' || !mediaConfig?.generateFileURL) {
      throw new Error('Expected generateFileURL to be defined on media collection config')
    }

    expect(
      mediaConfig.generateFileURL({
        collection: mockCollection,
        filename: 'hero.webp',
      }),
    ).toBe('https://media.example.com/hero.webp')

    expect(
      mediaConfig.generateFileURL({
        collection: mockCollection,
        filename: 'hero.webp',
        prefix: '',
      }),
    ).toBe('https://media.example.com/hero.webp')

    expect(
      mediaConfig.generateFileURL({
        collection: mockCollection,
        filename: 'hero.webp',
        prefix: 'tenants/acme',
      }),
    ).toBe('https://media.example.com/tenants/acme/hero.webp')

    expect(
      mediaConfig.generateFileURL({
        collection: mockCollection,
        filename: 'hero.webp',
        prefix: '/tenants/acme/',
      }),
    ).toBe('https://media.example.com/tenants/acme/hero.webp')
  })

  it('builds Next.js image remotePatterns from R2_PUBLIC_URL when configured', () => {
    expect(getR2RemotePatterns({})).toEqual([])
    expect(getR2RemotePatterns({ R2_PUBLIC_URL: 'not-a-url' })).toEqual([])
    expect(getR2RemotePatterns({ R2_PUBLIC_URL: 'ftp://files.example.com' })).toEqual([])

    expect(getR2RemotePatterns({ R2_PUBLIC_URL: 'https://pub-123.r2.dev/' })).toEqual([
      {
        hostname: 'pub-123.r2.dev',
        pathname: '/**',
        protocol: 'https',
      },
    ])

    expect(getR2RemotePatterns({ R2_PUBLIC_URL: 'http://localhost:9000/media/' })).toEqual([
      {
        hostname: 'localhost',
        pathname: '/media/**',
        port: '9000',
        protocol: 'http',
      },
    ])
  })

  it('keeps local disk storage active in Payload config when R2 env vars are unset', async () => {
    const resolvedConfig = await config
    const mediaCollection = resolvedConfig.collections.find((c) => c.slug === 'media')

    expect(mediaCollection).toBeDefined()
    expect(mediaCollection?.upload).toBeDefined()
    expect(
      typeof mediaCollection?.upload === 'object'
        ? mediaCollection.upload.disableLocalStorage
        : undefined,
    ).not.toBe(true)

    const fieldNames = (mediaCollection?.fields ?? [])
      .map((field) => ('name' in field ? field.name : undefined))
      .filter(Boolean)
    expect(fieldNames).toContain('prefix')
  })
})
