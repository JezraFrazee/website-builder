import { getPayload, type Payload } from 'payload'
import { beforeAll, describe, expect, it, vi } from 'vitest'

import { dynamic, GET } from '@/app/api/health/route'
import config from '@/payload.config'

describe('/api/health route', () => {
  let payload: Payload

  beforeAll(async () => {
    payload = await getPayload({ config: await config })
  })

  it('opts into dynamic rendering', () => {
    expect(dynamic).toBe('force-dynamic')
  })

  it('returns 200 with db status, usersCount, and local storage when healthy', async () => {
    const { totalDocs } = await payload.count({
      collection: 'users',
      overrideAccess: true,
    })

    const res = await GET()
    expect(res.status).toBe(200)
    expect(res.headers.get('cache-control')).toBe('no-store')

    const body = await res.json()
    expect(body).toEqual({
      db: 'connected',
      ok: true,
      storage: 'local',
      usersCount: totalDocs,
    })
  })

  it('reports r2 storage when R2 environment variables are configured', async () => {
    const prevBucket = process.env.R2_BUCKET
    const prevKey = process.env.R2_ACCESS_KEY_ID
    const prevSecret = process.env.R2_SECRET_ACCESS_KEY
    const prevEndpoint = process.env.R2_ENDPOINT

    process.env.R2_BUCKET = 'test-bucket'
    process.env.R2_ACCESS_KEY_ID = 'test-access-key'
    process.env.R2_SECRET_ACCESS_KEY = 'test-secret-key'
    process.env.R2_ENDPOINT = 'https://account.r2.cloudflarestorage.com'

    try {
      const res = await GET()
      expect(res.status).toBe(200)
      const body = await res.json()
      expect(body.ok).toBe(true)
      expect(body.storage).toBe('r2')
    } finally {
      if (prevBucket === undefined) delete process.env.R2_BUCKET
      else process.env.R2_BUCKET = prevBucket
      if (prevKey === undefined) delete process.env.R2_ACCESS_KEY_ID
      else process.env.R2_ACCESS_KEY_ID = prevKey
      if (prevSecret === undefined) delete process.env.R2_SECRET_ACCESS_KEY
      else process.env.R2_SECRET_ACCESS_KEY = prevSecret
      if (prevEndpoint === undefined) delete process.env.R2_ENDPOINT
      else process.env.R2_ENDPOINT = prevEndpoint
    }
  })

  it('returns 503 without leaking credentials or secrets when DB check fails', async () => {
    const countSpy = vi
      .spyOn(payload, 'count')
      .mockRejectedValueOnce(
        new Error(
          'Connection failed for mongodb+srv://admin:super-secret-pass@cluster.example.net/db',
        ),
      )

    try {
      const res = await GET()
      expect(res.status).toBe(503)
      expect(res.headers.get('cache-control')).toBe('no-store')

      const rawBody = await res.text()
      expect(rawBody).not.toContain('super-secret-pass')
      expect(rawBody).not.toContain('mongodb+srv')
      expect(rawBody).not.toContain('admin')

      const body = JSON.parse(rawBody)
      expect(body).toEqual({
        error: 'Healthcheck failed',
        ok: false,
      })
    } finally {
      countSpy.mockRestore()
    }
  })
})
