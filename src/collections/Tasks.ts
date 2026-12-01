import type { CollectionBeforeChangeHook, CollectionConfig } from 'payload'

const syncCompletedAt: CollectionBeforeChangeHook = ({ data, operation, originalDoc }) => {
  const nextStatus = data.status ?? originalDoc?.status

  if (nextStatus === 'done') {
    if (operation === 'create' || originalDoc?.status !== 'done' || !originalDoc?.completedAt) {
      return {
        ...data,
        completedAt: data.completedAt ?? new Date().toISOString(),
      }
    }
    return data
  }

  if (operation === 'create' || originalDoc?.completedAt != null || data.completedAt != null) {
    return {
      ...data,
      completedAt: null,
    }
  }

  return data
}

export const Tasks: CollectionConfig = {
  slug: 'tasks',
  orderable: true,
  admin: {
    defaultColumns: ['title', 'project', 'status', 'priority', 'dueDate', 'tags'],
    useAsTitle: 'title',
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
    },
    {
      name: 'description',
      type: 'textarea',
    },
    {
      type: 'row',
      fields: [
        {
          name: 'project',
          type: 'relationship',
          admin: {
            width: '50%',
          },
          index: true,
          relationTo: 'projects',
        },
        {
          name: 'parent',
          type: 'relationship',
          admin: {
            width: '50%',
          },
          filterOptions: ({ id }) => (id ? { id: { not_equals: id } } : true),
          index: true,
          label: 'Parent Task',
          relationTo: 'tasks',
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'dueDate',
          type: 'date',
          admin: {
            date: {
              pickerAppearance: 'dayAndTime',
            },
            width: '50%',
          },
          index: true,
        },
        {
          name: 'recurrence',
          type: 'text',
          admin: {
            description:
              'Optional recurrence rule or schedule (e.g. "every weekday", "RRULE:FREQ=WEEKLY")',
            placeholder: 'e.g. every weekday',
            width: '50%',
          },
        },
      ],
    },
    {
      name: 'subtasks',
      type: 'join',
      admin: {
        defaultColumns: ['title', 'status', 'priority', 'dueDate'],
      },
      collection: 'tasks',
      on: 'parent',
    },
    {
      name: 'status',
      type: 'select',
      admin: {
        position: 'sidebar',
      },
      defaultValue: 'todo',
      index: true,
      options: [
        { label: 'To Do', value: 'todo' },
        { label: 'In Progress', value: 'in-progress' },
        { label: 'Done', value: 'done' },
      ],
      required: true,
    },
    {
      name: 'completedAt',
      type: 'date',
      admin: {
        date: {
          pickerAppearance: 'dayAndTime',
        },
        position: 'sidebar',
        readOnly: true,
      },
    },
    {
      name: 'priority',
      type: 'select',
      admin: {
        position: 'sidebar',
      },
      defaultValue: '4',
      index: true,
      options: [
        { label: 'P1 — Urgent', value: '1' },
        { label: 'P2 — High', value: '2' },
        { label: 'P3 — Medium', value: '3' },
        { label: 'P4 — Normal', value: '4' },
      ],
      required: true,
    },
    {
      name: 'tags',
      type: 'relationship',
      admin: {
        position: 'sidebar',
      },
      hasMany: true,
      index: true,
      relationTo: 'tags',
    },
  ],
  hooks: {
    beforeChange: [syncCompletedAt],
  },
  timestamps: true,
}
