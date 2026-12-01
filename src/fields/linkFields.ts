import type { ArrayField } from 'payload'

export const createLinksField = (maxRows = 2): ArrayField => ({
  name: 'links',
  type: 'array',
  maxRows,
  labels: {
    singular: 'Link',
    plural: 'Links',
  },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'label',
          type: 'text',
          required: true,
          admin: {
            width: '50%',
          },
        },
        {
          name: 'url',
          type: 'text',
          required: true,
          admin: {
            width: '50%',
          },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'appearance',
          type: 'select',
          defaultValue: 'primary',
          options: [
            { label: 'Primary', value: 'primary' },
            { label: 'Secondary', value: 'secondary' },
            { label: 'Outline', value: 'outline' },
          ],
          admin: {
            width: '50%',
          },
        },
        {
          name: 'newTab',
          type: 'checkbox',
          defaultValue: false,
          label: 'Open in new tab',
          admin: {
            width: '50%',
          },
        },
      ],
    },
  ],
})
