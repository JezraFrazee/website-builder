const LOCALHOST_URL = 'http://localhost:3000'

type EnvSource = Record<string, string | undefined>

const normalizeOrigin = (value: string | undefined): string | null => {
  if (!value) {
    return null
  }

  const trimmed = value.trim()
  if (!trimmed) {
    return null
  }

  const hasScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(trimmed)
  const candidate = hasScheme ? trimmed : `https://${trimmed}`

  try {
    const parsed = new URL(candidate)
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null
    }
    return parsed.origin
  } catch {
    return null
  }
}

export const getServerURL = (env: EnvSource = process.env): string => {
  return (
    normalizeOrigin(env.NEXT_PUBLIC_SERVER_URL) ??
    normalizeOrigin(env.VERCEL_PROJECT_PRODUCTION_URL) ??
    normalizeOrigin(env.VERCEL_URL) ??
    LOCALHOST_URL
  )
}

export const getAllowedOrigins = (env: EnvSource = process.env): string[] => {
  const origins = new Set<string>()

  const add = (value: string | undefined) => {
    const origin = normalizeOrigin(value)
    if (origin) {
      origins.add(origin)
    }
  }

  add(getServerURL(env))
  add(env.VERCEL_PROJECT_PRODUCTION_URL)
  add(env.VERCEL_BRANCH_URL)
  add(env.VERCEL_URL)
  origins.add(LOCALHOST_URL)

  if (env.CORS_ORIGINS) {
    for (const rawOrigin of env.CORS_ORIGINS.split(',')) {
      add(rawOrigin)
    }
  }

  return Array.from(origins)
}
