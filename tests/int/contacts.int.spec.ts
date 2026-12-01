import { randomUUID } from 'node:crypto'
import { getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { POST as restPOST } from '@/app/(payload)/api/[...slug]/route'
import type { Contact, User } from '@/payload-types'
import config from '@/payload.config'

const MCP_URL = 'http://localhost:3000/api/mcp'

const mcpRequest = async (body: Record<string, unknown>, apiKey: string): Promise<Response> => {
  return restPOST(
    new Request(MCP_URL, {
      body: JSON.stringify(body),
      headers: {
        Accept: 'application/json, text/event-stream',
        Authorization: `users API-Key ${apiKey}`,
        'Content-Type': 'application/json',
      },
      method: 'POST',
    }),
    { params: Promise.resolve({ slug: ['mcp'] }) },
  )
}

describe('Contacts collection', () => {
  let payload: Payload
  let user: User
  const apiKey = randomUUID()
  const createdContactIds: string[] = []
  const createdTagIds: string[] = []

  beforeAll(async () => {
    payload = await getPayload({ config: await config })
    user = await payload.create({
      collection: 'users',
      data: {
        apiKey,
        email: `contacts-test-${randomUUID()}@example.com`,
        password: 'test-password-123',
      },
      overrideAccess: true,
    })
  })

  afterAll(async () => {
    for (const id of createdContactIds) {
      await payload
        .update({
          collection: 'contacts',
          data: { relations: [] },
          id,
          overrideAccess: true,
        })
        .catch(() => {})
    }
    for (const id of createdContactIds) {
      await payload
        .delete({
          collection: 'contacts',
          id,
          overrideAccess: true,
        })
        .catch(() => {})
    }
    for (const id of createdTagIds) {
      await payload
        .delete({
          collection: 'tags',
          id,
          overrideAccess: true,
        })
        .catch(() => {})
    }
    if (user?.id) {
      await payload.delete({
        collection: 'users',
        id: user.id,
        overrideAccess: true,
      })
    }
  })

  it('populates and updates fullName via hook and supports CRUD with contact arrays and tags', async () => {
    const tag = await payload.create({
      collection: 'tags',
      data: { name: `close-friends-${randomUUID()}` },
      overrideAccess: true,
    })
    createdTagIds.push(tag.id)

    const created = await payload.create({
      collection: 'contacts',
      data: {
        addresses: [
          {
            city: 'Portland',
            country: 'USA',
            label: 'Home',
            postalCode: '97205',
            state: 'OR',
            street: '742 Evergreen Terrace',
          },
        ],
        birthday: '1991-06-15T00:00:00.000Z',
        company: 'Northstar Studio',
        emails: [
          { email: 'maya.lin@example.com', label: 'Personal' },
          { email: 'maya@northstar.studio', label: 'Work' },
        ],
        firstName: '  Maya  ',
        lastContactedAt: '2026-11-20T00:00:00.000Z',
        lastName: ' Lin ',
        nickname: 'May',
        notes: 'Loves pour-over coffee and trail running.',
        phones: [{ label: 'Mobile', number: '+1 503-555-0192' }],
        role: 'Design Director',
        socialLinks: [{ platform: 'GitHub', url: 'https://github.com/mayalin' }],
        tags: [tag.id],
        website: 'https://mayalin.design',
      },
      overrideAccess: false,
      user,
    })
    createdContactIds.push(created.id)

    expect(created.fullName).toBe('Maya Lin')
    expect(created.nickname).toBe('May')
    expect(created.birthday).toContain('1991-06-15')
    expect(created.emails).toHaveLength(2)
    expect(created.phones).toHaveLength(1)
    expect(created.addresses?.[0]?.city).toBe('Portland')
    expect(created.socialLinks?.[0]?.platform).toBe('GitHub')
    expect(created.tags).toHaveLength(1)

    const found = await payload.find({
      collection: 'contacts',
      overrideAccess: false,
      user,
      where: {
        fullName: { contains: 'Maya Lin' },
      },
    })
    expect(found.docs.some((doc) => doc.id === created.id)).toBe(true)

    const updated = await payload.update({
      collection: 'contacts',
      data: { lastName: 'Chen' },
      id: created.id,
      overrideAccess: false,
      user,
    })
    expect(updated.fullName).toBe('Maya Chen')

    const mononym = await payload.create({
      collection: 'contacts',
      data: { firstName: 'Sora' },
      overrideAccess: false,
      user,
    })
    expect(mononym.fullName).toBe('Sora')

    await payload.delete({
      collection: 'contacts',
      id: mononym.id,
      overrideAccess: false,
      user,
    })

    const afterDelete = await payload.find({
      collection: 'contacts',
      overrideAccess: false,
      user,
      where: { id: { equals: mononym.id } },
    })
    expect(afterDelete.docs).toHaveLength(0)
  })

  it('links two contacts via typed relations and rejects self-referencing relations', async () => {
    const alice = await payload.create({
      collection: 'contacts',
      data: {
        firstName: 'Elena',
        lastName: 'Vance',
      },
      overrideAccess: false,
      user,
    })
    createdContactIds.push(alice.id)

    const bob = await payload.create({
      collection: 'contacts',
      data: {
        firstName: 'Marcus',
        lastName: 'Vance',
        relations: [
          {
            notes: 'Married since 2019',
            person: alice.id,
            relationType: 'spouse',
          },
        ],
      },
      overrideAccess: false,
      user,
    })
    createdContactIds.push(bob.id)

    const populated = await payload.findByID({
      collection: 'contacts',
      depth: 1,
      id: bob.id,
      overrideAccess: false,
      user,
    })
    expect(populated.relations).toHaveLength(1)
    expect(populated.relations?.[0]?.relationType).toBe('spouse')
    expect(populated.relations?.[0]?.notes).toBe('Married since 2019')
    const relatedPerson = populated.relations?.[0]?.person as Contact
    expect(relatedPerson.id).toBe(alice.id)
    expect(relatedPerson.fullName).toBe('Elena Vance')

    await expect(
      payload.update({
        collection: 'contacts',
        data: {
          relations: [
            {
              person: alice.id,
              relationType: 'friend',
            },
          ],
        },
        id: alice.id,
        overrideAccess: false,
        user,
      }),
    ).rejects.toThrow()
  })

  it('denies unauthenticated access to contacts', async () => {
    await expect(
      payload.find({
        collection: 'contacts',
        overrideAccess: false,
      }),
    ).rejects.toThrow()
  })

  it('exposes contacts in MCP tools for reading and editing', async () => {
    const infoRes = await mcpRequest(
      {
        id: 1,
        jsonrpc: '2.0',
        method: 'tools/call',
        params: { arguments: {}, name: 'getConfigInfo' },
      },
      apiKey,
    )
    expect(infoRes.status).toBe(200)
    const infoJson = await infoRes.json()
    const infoText: string = infoJson.result?.content?.[0]?.text ?? ''
    expect(infoText).toContain('contacts')

    const uniqueFirst = `McpContact${randomUUID().slice(0, 8)}`
    const createRes = await mcpRequest(
      {
        id: 2,
        jsonrpc: '2.0',
        method: 'tools/call',
        params: {
          arguments: {
            documents: [
              {
                data: {
                  emails: [{ email: 'mcp-contact@example.com', label: 'Work' }],
                  firstName: uniqueFirst,
                  lastName: 'Tester',
                },
              },
            ],
            returning: true,
            slug: 'contacts',
          },
          name: 'createDocuments',
        },
      },
      apiKey,
    )
    const createJson = await createRes.json()
    expect(createJson.result?.isError).not.toBe(true)
    const createdDoc = createJson.result?.structuredContent?.docs?.[0]?.doc
    expect(createdDoc?.id).toBeDefined()
    expect(createdDoc?.fullName).toBe(`${uniqueFirst} Tester`)

    const deleteRes = await mcpRequest(
      {
        id: 3,
        jsonrpc: '2.0',
        method: 'tools/call',
        params: {
          arguments: {
            id: createdDoc.id,
            slug: 'contacts',
          },
          name: 'deleteDocuments',
        },
      },
      apiKey,
    )
    const deleteJson = await deleteRes.json()
    expect(deleteJson.result?.isError).not.toBe(true)
  })
})
