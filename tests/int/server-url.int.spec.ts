import { describe, expect, it } from 'vitest'

import config from '@/payload.config'
import { getAllowedOrigins, getServerURL } from '@/utilities/serverURL'

describe('serverURL utilities', () => {
  describe('getServerURL', () => {
    it('prefers NEXT_PUBLIC_SERVER_URL over Vercel env vars and normalizes origin', () => {
      expect(
        getServerURL({
          NEXT_PUBLIC_SERVER_URL: 'https://custom.example.com/some/path/',
          VERCEL_PROJECT_PRODUCTION_URL: 'prod.vercel.app',
          VERCEL_URL: 'preview-123.vercel.app',
        }),
      ).toBe('https://custom.example.com')
    })

    it('falls back to VERCEL_PROJECT_PRODUCTION_URL with https://', () => {
      expect(
        getServerURL({
          NEXT_PUBLIC_SERVER_URL: '   ',
          VERCEL_PROJECT_PRODUCTION_URL: 'website-builder.vercel.app',
          VERCEL_URL: 'website-builder-abc123.vercel.app',
        }),
      ).toBe('https://website-builder.vercel.app')
    })

    it('falls back to VERCEL_URL with https:// when production URL is unset', () => {
      expect(
        getServerURL({
          VERCEL_URL: 'website-builder-abc123.vercel.app',
        }),
      ).toBe('https://website-builder-abc123.vercel.app')
    })

    it('handles Vercel env values that already include a protocol', () => {
      expect(
        getServerURL({
          VERCEL_URL: 'https://website-builder-abc123.vercel.app/',
        }),
      ).toBe('https://website-builder-abc123.vercel.app')
    })

    it('falls back to http://localhost:3000 when no env vars are set', () => {
      expect(getServerURL({})).toBe('http://localhost:3000')
    })

    it('ignores non-http(s) and malformed URLs', () => {
      expect(
        getServerURL({
          NEXT_PUBLIC_SERVER_URL: 'ftp://invalid.example.com',
          VERCEL_PROJECT_PRODUCTION_URL: 'not a valid host',
          VERCEL_URL: 'preview.vercel.app',
        }),
      ).toBe('https://preview.vercel.app')
    })
  })

  describe('getAllowedOrigins', () => {
    it('includes serverURL, Vercel URLs, localhost, and CORS_ORIGINS without duplicates', () => {
      const origins = getAllowedOrigins({
        CORS_ORIGINS:
          'https://tenant-a.example.com/, https://tenant-b.example.com, , ftp://ignored.example.com, https://prod.example.com',
        NEXT_PUBLIC_SERVER_URL: 'https://prod.example.com/',
        VERCEL_BRANCH_URL: 'app-git-main.vercel.app',
        VERCEL_PROJECT_PRODUCTION_URL: 'app.vercel.app',
        VERCEL_URL: 'app-12345.vercel.app',
      })

      expect(origins).toEqual([
        'https://prod.example.com',
        'https://app.vercel.app',
        'https://app-git-main.vercel.app',
        'https://app-12345.vercel.app',
        'http://localhost:3000',
        'https://tenant-a.example.com',
        'https://tenant-b.example.com',
      ])
    })

    it('defaults to localhost when env is empty', () => {
      expect(getAllowedOrigins({})).toEqual(['http://localhost:3000'])
    })
  })

  describe('payload config wiring', () => {
    it('wires serverURL, cors, and csrf from URL helpers', async () => {
      const resolvedConfig = await config
      const expectedServerURL = getServerURL()
      const expectedOrigins = getAllowedOrigins()

      expect(resolvedConfig.serverURL).toBe(expectedServerURL)
      expect(resolvedConfig.cors).toEqual(expectedOrigins)
      expect(resolvedConfig.csrf).toEqual(expect.arrayContaining(expectedOrigins))
    })
  })
})
