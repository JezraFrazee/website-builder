import type { CollectionConfig } from 'payload'

export const Projects: CollectionConfig = {
  slug: 'projects',
  orderable: true,
  admin: {
    defaultColumns: ['name', 'isArchived', 'updatedAt'],
    useAsTitle: 'name',
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
    },
    {
      name: 'description',
      type: 'textarea',
    },
    {
      name: 'tasks',
      type: 'join',
      admin: {
        defaultColumns: ['title', 'status', 'priority', 'dueDate'],
      },
      collection: 'tasks',
      on: 'project',
    },
    {
      name: 'isArchived',
      type: 'checkbox',
      admin: {
        position: 'sidebar',
      },
      defaultValue: false,
      index: true,
    },
  ],
  timestamps: true,
}
