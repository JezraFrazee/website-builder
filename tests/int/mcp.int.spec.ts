import { randomUUID } from 'node:crypto'
import { getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { GET as wellKnownOAuthGET } from '@/app/.well-known/oauth-protected-resource/[[...path]]/route'
import { GET as restGET, POST as restPOST } from '@/app/(payload)/api/[...slug]/route'
import config from '@/payload.config'

const MCP_URL = 'http://localhost:3000/api/mcp'

const mcpRequest = async (body: Record<string, unknown>, apiKey?: string): Promise<Response> => {
  const headers: Record<string, string> = {
    Accept: 'application/json, text/event-stream',
    'Content-Type': 'application/json',
  }

  if (apiKey) {
    headers.Authorization = `users API-Key ${apiKey}`
  }

  return restPOST(
    new Request(MCP_URL, {
      body: JSON.stringify(body),
      headers,
      method: 'POST',
    }),
    { params: Promise.resolve({ slug: ['mcp'] }) },
  )
}

describe('MCP endpoint', () => {
  let payload: Payload
  let userId: number
  const apiKey = randomUUID()
  const email = `mcp-test-${randomUUID()}@example.com`

  beforeAll(async () => {
    payload = await getPayload({ config: await config })
    const user = await payload.create({
      collection: 'users',
      data: {
        apiKey,
        email,
        password: 'test-password-123',
      },
      overrideAccess: true,
    })
    userId = user.id
  })

  afterAll(async () => {
    if (userId) {
      await payload.delete({
        collection: 'users',
        id: userId,
        overrideAccess: true,
      })
    }
  })

  it('challenges unauthenticated MCP requests with OAuth metadata', async () => {
    const res = await mcpRequest({
      id: 1,
      jsonrpc: '2.0',
      method: 'initialize',
      params: {
        capabilities: {},
        clientInfo: { name: 'test-client', version: '1.0.0' },
        protocolVersion: '2025-03-26',
      },
    })

    expect(res.status).toBe(401)
    expect(res.headers.get('www-authenticate')).toContain(
      'resource_metadata="http://localhost:3000/api/mcp/oauth-protected-resource"',
    )
  })

  it('serves RFC 9728 OAuth protected resource metadata and OpenID discovery', async () => {
    const wellKnownRes = await wellKnownOAuthGET(
      new Request('http://localhost:3000/.well-known/oauth-protected-resource/api/mcp'),
    )
    expect(wellKnownRes.status).toBe(200)
    const metadata = await wellKnownRes.json()
    expect(metadata).toMatchObject({
      authorization_servers: ['http://localhost:3000/api/mcp/oauth'],
      resource: 'http://localhost:3000/api/mcp',
    })

    const oidcRes = await restGET(
      new Request('http://localhost:3000/api/mcp/oauth/.well-known/openid-configuration'),
      {
        params: Promise.resolve({ slug: ['mcp', 'oauth', '.well-known', 'openid-configuration'] }),
      },
    )
    expect(oidcRes.status).toBe(200)
    const oidc = await oidcRes.json()
    expect(oidc).toMatchObject({
      authorization_endpoint: 'http://localhost:3000/api/mcp/oauth/authorize',
      issuer: 'http://localhost:3000/api/mcp/oauth',
      registration_endpoint: 'http://localhost:3000/api/mcp/oauth/register',
      token_endpoint: 'http://localhost:3000/api/mcp/oauth/token',
    })
  })

  it('initializes and lists MCP tools when authenticated with a user API key', async () => {
    const initRes = await mcpRequest(
      {
        id: 1,
        jsonrpc: '2.0',
        method: 'initialize',
        params: {
          capabilities: {},
          clientInfo: { name: 'cursor-test', version: '1.0.0' },
          protocolVersion: '2025-03-26',
        },
      },
      apiKey,
    )
    expect(initRes.status).toBe(200)
    const initJson = await initRes.json()
    expect(initJson.result?.serverInfo?.name).toBe('website-builder')

    const toolsRes = await mcpRequest(
      {
        id: 2,
        jsonrpc: '2.0',
        method: 'tools/list',
        params: {},
      },
      apiKey,
    )
    expect(toolsRes.status).toBe(200)
    const toolsJson = await toolsRes.json()
    const toolNames = (toolsJson.result?.tools ?? []).map((t: { name: string }) => t.name)
    expect(toolNames).toEqual(
      expect.arrayContaining([
        'getConfigInfo',
        'findDocuments',
        'createDocuments',
        'updateDocument',
        'deleteDocuments',
        'getCollectionSchema',
        'getUploadInstructions',
      ]),
    )
  })

  it('supports reading and editing content collections while keeping users read-only', async () => {
    const infoRes = await mcpRequest(
      {
        id: 10,
        jsonrpc: '2.0',
        method: 'tools/call',
        params: { arguments: {}, name: 'getConfigInfo' },
      },
      apiKey,
    )
    const infoJson = await infoRes.json()
    const infoText: string = infoJson.result?.content?.[0]?.text ?? ''
    expect(infoText).toContain('media')
    expect(infoText).toContain('folders')
    expect(infoText).toContain('tags')

    const tagName = `mcp-tag-${randomUUID()}`
    const createRes = await mcpRequest(
      {
        id: 11,
        jsonrpc: '2.0',
        method: 'tools/call',
        params: {
          arguments: {
            documents: [{ data: { name: tagName } }],
            returning: true,
            slug: 'tags',
          },
          name: 'createDocuments',
        },
      },
      apiKey,
    )
    const createJson = await createRes.json()
    expect(createJson.result?.isError).not.toBe(true)
    const createdId = createJson.result?.structuredContent?.docs?.[0]?.doc?.id
    expect(createdId).toBeDefined()

    const updatedName = `${tagName}-updated`
    const updateRes = await mcpRequest(
      {
        id: 12,
        jsonrpc: '2.0',
        method: 'tools/call',
        params: {
          arguments: {
            data: { name: updatedName },
            id: createdId,
            returning: true,
            slug: 'tags',
          },
          name: 'updateDocument',
        },
      },
      apiKey,
    )
    const updateJson = await updateRes.json()
    expect(updateJson.result?.isError).not.toBe(true)
    expect(updateJson.result?.content?.[0]?.text).toContain(updatedName)

    const findRes = await mcpRequest(
      {
        id: 13,
        jsonrpc: '2.0',
        method: 'tools/call',
        params: {
          arguments: {
            id: createdId,
            slug: 'tags',
          },
          name: 'findDocuments',
        },
      },
      apiKey,
    )
    const findJson = await findRes.json()
    expect(findJson.result?.content?.[0]?.text).toContain(updatedName)

    const deleteRes = await mcpRequest(
      {
        id: 14,
        jsonrpc: '2.0',
        method: 'tools/call',
        params: {
          arguments: {
            id: createdId,
            slug: 'tags',
          },
          name: 'deleteDocuments',
        },
      },
      apiKey,
    )
    const deleteJson = await deleteRes.json()
    expect(deleteJson.result?.isError).not.toBe(true)

    const usersReadRes = await mcpRequest(
      {
        id: 15,
        jsonrpc: '2.0',
        method: 'tools/call',
        params: {
          arguments: {
            limit: 1,
            slug: 'users',
          },
          name: 'findDocuments',
        },
      },
      apiKey,
    )
    const usersReadJson = await usersReadRes.json()
    expect(usersReadJson.result?.isError).not.toBe(true)
    expect(usersReadJson.result?.content?.[0]?.text).toContain(email)

    const usersCreateRes = await mcpRequest(
      {
        id: 16,
        jsonrpc: '2.0',
        method: 'tools/call',
        params: {
          arguments: {
            documents: [{ data: { email: 'blocked@example.com', password: 'password123' } }],
            slug: 'users',
          },
          name: 'createDocuments',
        },
      },
      apiKey,
    )
    const usersCreateJson = await usersCreateRes.json()
    expect(usersCreateJson.result?.isError).toBe(true)
    expect(usersCreateJson.result?.content?.[0]?.text).toContain(
      'not enabled for collection "users"',
    )
  })
})
