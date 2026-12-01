import { MongoMemoryReplSet } from 'mongodb-memory-server'

export default async function globalSetup() {
  process.env.PAYLOAD_SECRET ||= 'test-secret-for-vitest'

  if (
    process.env.USE_EXTERNAL_MONGODB === 'true' &&
    (process.env.DATABASE_URI || process.env.DATABASE_URL)
  ) {
    return
  }

  const replSet = await MongoMemoryReplSet.create({
    replSet: {
      count: 1,
      dbName: 'website-builder-test',
    },
  })

  const uri = replSet.getUri('website-builder-test')
  process.env.DATABASE_URI = uri
  process.env.DATABASE_URL = uri

  return async () => {
    await replSet.stop()
  }
}
