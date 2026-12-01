import type { CollectionConfig } from 'payload'

export const Projects: CollectionConfig = {
  slug: 'projects',
  admin: {
    defaultColumns: ['name', 'parent', 'viewStyle', 'isFavorite', 'isArchived', 'sortOrder'],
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
      type: 'row',
      fields: [
        {
          name: 'parent',
          type: 'relationship',
          admin: {
            width: '50%',
          },
          filterOptions: ({ id }) => (id ? { id: { not_equals: id } } : true),
          index: true,
          label: 'Parent Project',
          relationTo: 'projects',
        },
        {
          name: 'color',
          type: 'text',
          admin: {
            placeholder: '#db4035',
            width: '50%',
          },
        },
      ],
    },
    {
      name: 'viewStyle',
      type: 'select',
      admin: {
        position: 'sidebar',
      },
      defaultValue: 'list',
      options: [
        { label: 'List', value: 'list' },
        { label: 'Board', value: 'board' },
      ],
      required: true,
    },
    {
      name: 'isFavorite',
      type: 'checkbox',
      admin: {
        position: 'sidebar',
      },
      defaultValue: false,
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
    {
      name: 'sortOrder',
      type: 'number',
      admin: {
        position: 'sidebar',
      },
      defaultValue: 0,
      index: true,
    },
  ],
  timestamps: true,
}
