import type { ArrayField, Field } from 'payload'

export const createLinkFields = ({ required = true }: { required?: boolean } = {}): Field[] => [
  {
    type: 'row',
    fields: [
      {
        name: 'label',
        type: 'text',
        required,
      },
      {
        name: 'url',
        type: 'text',
        required,
      },
    ],
  },
  {
    name: 'openInNewTab',
    type: 'checkbox',
    defaultValue: false,
  },
]

export const createSocialLinksField = (): ArrayField => ({
  name: 'socialLinks',
  type: 'array',
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'platform',
          type: 'text',
          admin: {
            placeholder: 'e.g. LinkedIn, X, Instagram, GitHub',
          },
          required: true,
        },
        {
          name: 'url',
          type: 'text',
          admin: {
            placeholder: 'https://...',
          },
          required: true,
        },
      ],
    },
  ],
})
