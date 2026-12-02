import { randomUUID } from 'node:crypto'
import { getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { POST as restPOST } from '@/app/(payload)/api/[...slug]/route'
import config from '@/payload.config'
import type { Project, Tag, Task } from '@/payload-types'

const MCP_URL = 'http://localhost:3000/api/mcp'

const mcpRequest = async (body: Record<string, unknown>, apiKey: string): Promise<Response> =>
  restPOST(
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

describe('Projects and Tasks collections', () => {
  let payload: Payload
  let userId: number
  const apiKey = randomUUID()
  const email = `tasks-test-${randomUUID()}@example.com`

  const createdTaskIds: number[] = []
  const createdProjectIds: number[] = []
  const createdTagIds: number[] = []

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
    for (const id of [...createdTaskIds].reverse()) {
      await payload.delete({ collection: 'tasks', id, overrideAccess: true }).catch(() => undefined)
    }
    for (const id of [...createdProjectIds].reverse()) {
      await payload
        .delete({ collection: 'projects', id, overrideAccess: true })
        .catch(() => undefined)
    }
    for (const id of [...createdTagIds].reverse()) {
      await payload.delete({ collection: 'tags', id, overrideAccess: true }).catch(() => undefined)
    }
    if (userId) {
      await payload
        .delete({ collection: 'users', id: userId, overrideAccess: true })
        .catch(() => undefined)
    }
  })

  it('supports projects CRUD', async () => {
    const project = await payload.create({
      collection: 'projects',
      data: {
        description: 'Top-level product roadmap',
        name: `Product Launch ${randomUUID()}`,
      },
      overrideAccess: true,
    })
    createdProjectIds.push(project.id)

    expect(project.description).toBe('Top-level product roadmap')
    expect(project.isArchived).toBe(false)

    const updated = await payload.update({
      collection: 'projects',
      data: { isArchived: true },
      id: project.id,
      overrideAccess: true,
    })
    expect(updated.isArchived).toBe(true)

    await payload.delete({
      collection: 'projects',
      id: project.id,
      overrideAccess: true,
    })
    const remaining = await payload.find({
      collection: 'projects',
      overrideAccess: true,
      where: { id: { equals: project.id } },
    })
    expect(remaining.totalDocs).toBe(0)
  })

  it('supports tasks CRUD, subtasks, project/tag relationships, join fields, and completedAt hook', async () => {
    const project = await payload.create({
      collection: 'projects',
      data: {
        name: `Engineering ${randomUUID()}`,
      },
      overrideAccess: true,
    })
    const otherProject = await payload.create({
      collection: 'projects',
      data: {
        name: `Design ${randomUUID()}`,
      },
      overrideAccess: true,
    })
    createdProjectIds.push(project.id, otherProject.id)

    const tagUrgent = await payload.create({
      collection: 'tags',
      data: { name: `urgent-${randomUUID()}` },
      overrideAccess: true,
    })
    const tagBackend = await payload.create({
      collection: 'tags',
      data: { name: `backend-${randomUUID()}` },
      overrideAccess: true,
    })
    createdTagIds.push(tagUrgent.id, tagBackend.id)

    const dueDate = '2026-12-15T17:00:00.000Z'
    const parentTask = await payload.create({
      collection: 'tasks',
      data: {
        description: 'Ship projects and tasks collections with tests',
        dueDate,
        priority: '1',
        project: project.id,
        recurrence: 'every weekday',
        status: 'todo',
        tags: [tagUrgent.id, tagBackend.id],
        title: `Build task manager ${randomUUID()}`,
      },
      overrideAccess: true,
    })
    createdTaskIds.push(parentTask.id)

    expect(parentTask.status).toBe('todo')
    expect(parentTask.completedAt).toBeNull()
    expect(parentTask.priority).toBe('1')
    expect(parentTask.recurrence).toBe('every weekday')

    const subtaskA = await payload.create({
      collection: 'tasks',
      data: {
        parent: parentTask.id,
        priority: '4',
        project: project.id,
        status: 'todo',
        title: `Write integration tests ${randomUUID()}`,
      },
      overrideAccess: true,
    })
    const subtaskB = await payload.create({
      collection: 'tasks',
      data: {
        parent: parentTask.id,
        priority: '2',
        project: project.id,
        status: 'in-progress',
        title: `Verify join fields ${randomUUID()}`,
      },
      overrideAccess: true,
    })
    const otherProjectTask = await payload.create({
      collection: 'tasks',
      data: {
        priority: '3',
        project: otherProject.id,
        status: 'todo',
        title: `Unrelated design task ${randomUUID()}`,
      },
      overrideAccess: true,
    })
    createdTaskIds.push(subtaskA.id, subtaskB.id, otherProjectTask.id)

    expect(subtaskA.priority).toBe('4')
    expect(subtaskA.status).toBe('todo')
    expect(subtaskA.completedAt).toBeNull()

    const populatedSubtask = await payload.findByID({
      collection: 'tasks',
      depth: 1,
      id: subtaskA.id,
      overrideAccess: true,
    })
    expect((populatedSubtask.parent as Task)?.id).toBe(parentTask.id)
    expect((populatedSubtask.project as Project)?.id).toBe(project.id)
    expect(populatedSubtask.subtasks?.docs ?? []).toHaveLength(0)

    const populatedParent = await payload.findByID({
      collection: 'tasks',
      depth: 1,
      id: parentTask.id,
      overrideAccess: true,
    })
    expect((populatedParent.project as Project)?.id).toBe(project.id)
    const populatedTagIds = ((populatedParent.tags as Tag[]) ?? []).map((t) => t.id)
    expect(populatedTagIds).toEqual(expect.arrayContaining([tagUrgent.id, tagBackend.id]))

    // Verify Tasks.subtasks join field returns populated child tasks referencing this parent
    const joinedSubtasks = (populatedParent.subtasks?.docs ?? []) as Task[]
    expect(joinedSubtasks).toHaveLength(2)
    expect(joinedSubtasks.every((doc) => typeof doc === 'object' && doc !== null)).toBe(true)
    const joinedSubtaskIds = joinedSubtasks.map((doc) => doc.id)
    expect(joinedSubtaskIds.sort()).toEqual([subtaskA.id, subtaskB.id].sort())
    expect(joinedSubtaskIds).not.toContain(parentTask.id)
    expect(joinedSubtaskIds).not.toContain(otherProjectTask.id)

    // Verify Projects.tasks join field returns populated tasks belonging to the project
    const populatedProject = await payload.findByID({
      collection: 'projects',
      depth: 1,
      id: project.id,
      overrideAccess: true,
    })
    const joinedProjectTasks = (populatedProject.tasks?.docs ?? []) as Task[]
    expect(joinedProjectTasks).toHaveLength(3)
    expect(joinedProjectTasks.every((doc) => typeof doc === 'object' && doc !== null)).toBe(true)
    const joinedProjectTaskIds = joinedProjectTasks.map((doc) => doc.id)
    expect(joinedProjectTaskIds.sort()).toEqual([parentTask.id, subtaskA.id, subtaskB.id].sort())
    expect(joinedProjectTaskIds).not.toContain(otherProjectTask.id)

    const populatedOtherProject = await payload.findByID({
      collection: 'projects',
      depth: 1,
      id: otherProject.id,
      overrideAccess: true,
    })
    const joinedOtherProjectTasks = (populatedOtherProject.tasks?.docs ?? []) as Task[]
    expect(joinedOtherProjectTasks.map((doc) => doc.id)).toEqual([otherProjectTask.id])

    await expect(
      payload.update({
        collection: 'tasks',
        data: { parent: parentTask.id },
        id: parentTask.id,
        overrideAccess: true,
      }),
    ).rejects.toThrow()

    const inProgress = await payload.update({
      collection: 'tasks',
      data: { status: 'in-progress' },
      id: parentTask.id,
      overrideAccess: true,
    })
    expect(inProgress.status).toBe('in-progress')
    expect(inProgress.completedAt).toBeNull()

    const completed = await payload.update({
      collection: 'tasks',
      data: { status: 'done' },
      id: parentTask.id,
      overrideAccess: true,
    })
    expect(completed.status).toBe('done')
    expect(typeof completed.completedAt).toBe('string')
    const firstCompletedAt = completed.completedAt

    const editedWhileDone = await payload.update({
      collection: 'tasks',
      data: { description: 'Updated description while done' },
      id: parentTask.id,
      overrideAccess: true,
    })
    expect(editedWhileDone.status).toBe('done')
    expect(editedWhileDone.completedAt).toBe(firstCompletedAt)

    const reopened = await payload.update({
      collection: 'tasks',
      data: { status: 'todo' },
      id: parentTask.id,
      overrideAccess: true,
    })
    expect(reopened.status).toBe('todo')
    expect(reopened.completedAt).toBeNull()

    const createdDone = await payload.create({
      collection: 'tasks',
      data: {
        priority: '4',
        status: 'done',
        title: `Already finished ${randomUUID()}`,
      },
      overrideAccess: true,
    })
    createdTaskIds.push(createdDone.id)
    expect(typeof createdDone.completedAt).toBe('string')
  })

  it('exposes projects and tasks through MCP tools', async () => {
    const infoRes = await mcpRequest(
      {
        id: 100,
        jsonrpc: '2.0',
        method: 'tools/call',
        params: { arguments: {}, name: 'getConfigInfo' },
      },
      apiKey,
    )
    expect(infoRes.status).toBe(200)
    const infoJson = await infoRes.json()
    const infoText: string = infoJson.result?.content?.[0]?.text ?? ''
    expect(infoText).toContain('projects')
    expect(infoText).toContain('tasks')

    const projectName = `MCP Project ${randomUUID()}`
    const createProjectRes = await mcpRequest(
      {
        id: 101,
        jsonrpc: '2.0',
        method: 'tools/call',
        params: {
          arguments: {
            documents: [{ data: { name: projectName } }],
            returning: true,
            slug: 'projects',
          },
          name: 'createDocuments',
        },
      },
      apiKey,
    )
    const createProjectJson = await createProjectRes.json()
    expect(createProjectJson.result?.isError).not.toBe(true)
    const mcpProjectDoc = createProjectJson.result?.structuredContent?.docs?.[0]?.doc
    const mcpProjectId: number = mcpProjectDoc?.id
    expect(mcpProjectId).toBeDefined()
    expect(mcpProjectDoc?.isArchived).toBe(false)
    createdProjectIds.push(mcpProjectId)

    const taskTitle = `MCP Task ${randomUUID()}`
    const createTaskRes = await mcpRequest(
      {
        id: 102,
        jsonrpc: '2.0',
        method: 'tools/call',
        params: {
          arguments: {
            documents: [
              {
                data: {
                  project: mcpProjectId,
                  title: taskTitle,
                },
              },
            ],
            returning: true,
            slug: 'tasks',
          },
          name: 'createDocuments',
        },
      },
      apiKey,
    )
    const createTaskJson = await createTaskRes.json()
    expect(createTaskJson.result?.isError).not.toBe(true)
    const mcpTaskDoc = createTaskJson.result?.structuredContent?.docs?.[0]?.doc
    const mcpTaskId: number = mcpTaskDoc?.id
    expect(mcpTaskId).toBeDefined()
    expect(mcpTaskDoc?.status).toBe('todo')
    expect(mcpTaskDoc?.priority).toBe('4')
    createdTaskIds.push(mcpTaskId)

    const completeTaskRes = await mcpRequest(
      {
        id: 103,
        jsonrpc: '2.0',
        method: 'tools/call',
        params: {
          arguments: {
            data: { status: 'done' },
            id: mcpTaskId,
            returning: true,
            slug: 'tasks',
          },
          name: 'updateDocument',
        },
      },
      apiKey,
    )
    const completeTaskJson = await completeTaskRes.json()
    expect(completeTaskJson.result?.isError).not.toBe(true)
    const completedText: string = completeTaskJson.result?.content?.[0]?.text ?? ''
    expect(completedText).toContain('"status":"done"')
    expect(completedText).toContain('"completedAt"')

    const verifiedMcpTask = await payload.findByID({
      collection: 'tasks',
      id: mcpTaskId,
      overrideAccess: true,
    })
    expect(verifiedMcpTask.status).toBe('done')
    expect(typeof verifiedMcpTask.completedAt).toBe('string')

    const deleteTaskRes = await mcpRequest(
      {
        id: 104,
        jsonrpc: '2.0',
        method: 'tools/call',
        params: {
          arguments: { id: mcpTaskId, slug: 'tasks' },
          name: 'deleteDocuments',
        },
      },
      apiKey,
    )
    expect((await deleteTaskRes.json()).result?.isError).not.toBe(true)

    const deleteProjectRes = await mcpRequest(
      {
        id: 105,
        jsonrpc: '2.0',
        method: 'tools/call',
        params: {
          arguments: { id: mcpProjectId, slug: 'projects' },
          name: 'deleteDocuments',
        },
      },
      apiKey,
    )
    expect((await deleteProjectRes.json()).result?.isError).not.toBe(true)
  })

  it('enables orderable (_order populated and sortable) on projects and tasks', async () => {
    expect(payload.collections.projects.config.orderable).toBe(true)
    expect(payload.collections.tasks.config.orderable).toBe(true)

    const firstProject = await payload.create({
      collection: 'projects',
      data: { name: `Order Project 1 ${randomUUID()}` },
      overrideAccess: true,
    })
    const secondProject = await payload.create({
      collection: 'projects',
      data: { name: `Order Project 2 ${randomUUID()}` },
      overrideAccess: true,
    })
    createdProjectIds.push(firstProject.id, secondProject.id)

    expect(typeof firstProject._order).toBe('string')
    expect(typeof secondProject._order).toBe('string')
    expect((firstProject._order ?? '') < (secondProject._order ?? '')).toBe(true)

    const sortedProjects = await payload.find({
      collection: 'projects',
      overrideAccess: true,
      sort: '_order',
      where: { id: { in: [firstProject.id, secondProject.id] } },
    })
    expect(sortedProjects.docs.map((doc) => doc.id)).toEqual([firstProject.id, secondProject.id])

    const firstTask = await payload.create({
      collection: 'tasks',
      data: {
        priority: '2',
        project: firstProject.id,
        status: 'todo',
        title: `Order Task 1 ${randomUUID()}`,
      },
      overrideAccess: true,
    })
    const secondTask = await payload.create({
      collection: 'tasks',
      data: {
        priority: '2',
        project: firstProject.id,
        status: 'todo',
        title: `Order Task 2 ${randomUUID()}`,
      },
      overrideAccess: true,
    })
    createdTaskIds.push(firstTask.id, secondTask.id)

    expect(typeof firstTask._order).toBe('string')
    expect(typeof secondTask._order).toBe('string')
    expect((firstTask._order ?? '') < (secondTask._order ?? '')).toBe(true)

    const sortedTasks = await payload.find({
      collection: 'tasks',
      overrideAccess: true,
      sort: '_order',
      where: { id: { in: [firstTask.id, secondTask.id] } },
    })
    expect(sortedTasks.docs.map((doc) => doc.id)).toEqual([firstTask.id, secondTask.id])

    const reversedTasks = await payload.find({
      collection: 'tasks',
      overrideAccess: true,
      sort: '-_order',
      where: { id: { in: [firstTask.id, secondTask.id] } },
    })
    expect(reversedTasks.docs.map((doc) => doc.id)).toEqual([secondTask.id, firstTask.id])
  })
})
