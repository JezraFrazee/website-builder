import config from '@payload-config'
import { getPayload, type Payload } from 'payload'

export const dynamic = 'force-dynamic'

type StorageBackend = 'local' | 'r2'

const detectStorage = (
  payload: Payload,
  env: Record<string, string | undefined> = process.env,
): StorageBackend => {
  const mediaUpload = payload.collections?.media?.config?.upload
  if (
    mediaUpload &&
    typeof mediaUpload === 'object' &&
    (mediaUpload.disableLocalStorage || Boolean(mediaUpload.fileOperations))
  ) {
    return 'r2'
  }

  const hasR2Env = Boolean(
    env.R2_BUCKET &&
    env.R2_ACCESS_KEY_ID &&
    env.R2_SECRET_ACCESS_KEY &&
    (env.R2_ENDPOINT || env.R2_ACCOUNT_ID),
  )

  return hasR2Env ? 'r2' : 'local'
}

export async function GET(): Promise<Response> {
  try {
    const payload = await getPayload({ config })
    const { totalDocs: usersCount } = await payload.count({
      collection: 'users',
      overrideAccess: true,
    })

    return Response.json(
      {
        db: 'connected',
        ok: true,
        storage: detectStorage(payload),
        usersCount,
      },
      {
        headers: {
          'Cache-Control': 'no-store',
        },
        status: 200,
      },
    )
  } catch {
    return Response.json(
      {
        error: 'Healthcheck failed',
        ok: false,
      },
      {
        headers: {
          'Cache-Control': 'no-store',
        },
        status: 503,
      },
    )
  }
}
