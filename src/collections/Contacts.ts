import type {
  Access,
  CollectionConfig,
  FieldHook,
  RelationshipFieldSingleValidation,
} from 'payload'
import { validations } from 'payload'

const isAuthenticated: Access = ({ req }) => Boolean(req.user)

const computeFullName: FieldHook = ({ originalDoc, siblingData }) => {
  const firstName =
    siblingData?.firstName !== undefined ? siblingData.firstName : originalDoc?.firstName
  const lastName =
    siblingData?.lastName !== undefined ? siblingData.lastName : originalDoc?.lastName

  return [firstName, lastName]
    .filter((part): part is string => typeof part === 'string' && part.trim().length > 0)
    .map((part) => part.trim())
    .join(' ')
}

const validateRelationPerson: RelationshipFieldSingleValidation = (value, options) => {
  const relatedId = typeof value === 'object' && value !== null && 'id' in value ? value.id : value

  if (
    options.id !== undefined &&
    relatedId !== undefined &&
    relatedId !== null &&
    String(relatedId) === String(options.id)
  ) {
    return 'A contact cannot be related to themselves.'
  }

  return validations.relationship(value, options)
}

export const Contacts: CollectionConfig = {
  slug: 'contacts',
  access: {
    create: isAuthenticated,
    delete: isAuthenticated,
    read: isAuthenticated,
    update: isAuthenticated,
  },
  admin: {
    defaultColumns: ['fullName', 'company', 'role', 'birthday', 'lastContactedAt'],
    listSearchableFields: ['fullName', 'firstName', 'lastName', 'nickname', 'company', 'role'],
    useAsTitle: 'fullName',
  },
  fields: [
    {
      name: 'fullName',
      type: 'text',
      admin: {
        position: 'sidebar',
        readOnly: true,
      },
      hooks: {
        beforeValidate: [computeFullName],
      },
      index: true,
    },
    {
      name: 'photo',
      type: 'upload',
      admin: {
        position: 'sidebar',
      },
      relationTo: 'media',
    },
    {
      name: 'tags',
      type: 'relationship',
      admin: {
        position: 'sidebar',
      },
      hasMany: true,
      relationTo: 'tags',
    },
    {
      name: 'lastContactedAt',
      type: 'date',
      admin: {
        date: {
          displayFormat: 'MMM d, yyyy',
          pickerAppearance: 'dayOnly',
        },
        position: 'sidebar',
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'firstName',
          type: 'text',
          admin: {
            width: '50%',
          },
          required: true,
        },
        {
          name: 'lastName',
          type: 'text',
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
          name: 'nickname',
          type: 'text',
          admin: {
            width: '50%',
          },
        },
        {
          name: 'birthday',
          type: 'date',
          admin: {
            date: {
              displayFormat: 'MMM d, yyyy',
              pickerAppearance: 'dayOnly',
            },
            width: '50%',
          },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'company',
          type: 'text',
          admin: {
            width: '50%',
          },
        },
        {
          name: 'role',
          type: 'text',
          admin: {
            width: '50%',
          },
        },
      ],
    },
    {
      name: 'website',
      type: 'text',
      admin: {
        placeholder: 'https://example.com',
      },
    },
    {
      name: 'emails',
      type: 'array',
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'label',
              type: 'text',
              admin: {
                placeholder: 'e.g. Personal, Work',
                width: '35%',
              },
            },
            {
              name: 'email',
              type: 'email',
              admin: {
                width: '65%',
              },
              required: true,
            },
          ],
        },
      ],
      labels: {
        plural: 'Emails',
        singular: 'Email',
      },
    },
    {
      name: 'phones',
      type: 'array',
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'label',
              type: 'text',
              admin: {
                placeholder: 'e.g. Mobile, Home, Work',
                width: '35%',
              },
            },
            {
              name: 'number',
              type: 'text',
              admin: {
                width: '65%',
              },
              required: true,
            },
          ],
        },
      ],
      labels: {
        plural: 'Phones',
        singular: 'Phone',
      },
    },
    {
      name: 'addresses',
      type: 'array',
      fields: [
        {
          name: 'label',
          type: 'text',
          admin: {
            placeholder: 'e.g. Home, Work',
          },
        },
        {
          name: 'street',
          type: 'text',
        },
        {
          type: 'row',
          fields: [
            {
              name: 'city',
              type: 'text',
              admin: {
                width: '50%',
              },
            },
            {
              name: 'state',
              type: 'text',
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
              name: 'postalCode',
              type: 'text',
              admin: {
                width: '50%',
              },
            },
            {
              name: 'country',
              type: 'text',
              admin: {
                width: '50%',
              },
            },
          ],
        },
      ],
      labels: {
        plural: 'Addresses',
        singular: 'Address',
      },
    },
    {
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
                placeholder: 'e.g. LinkedIn, GitHub, X',
                width: '35%',
              },
              required: true,
            },
            {
              name: 'url',
              type: 'text',
              admin: {
                placeholder: 'https://...',
                width: '65%',
              },
              required: true,
            },
          ],
        },
      ],
      labels: {
        plural: 'Social Links',
        singular: 'Social Link',
      },
    },
    {
      name: 'relations',
      type: 'array',
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'person',
              type: 'relationship',
              admin: {
                width: '55%',
              },
              filterOptions: ({ id }) => {
                if (!id) return true
                return {
                  id: {
                    not_equals: id,
                  },
                }
              },
              relationTo: 'contacts',
              required: true,
              validate: validateRelationPerson,
            },
            {
              name: 'relationType',
              type: 'select',
              admin: {
                width: '45%',
              },
              options: [
                { label: 'Spouse', value: 'spouse' },
                { label: 'Partner', value: 'partner' },
                { label: 'Parent', value: 'parent' },
                { label: 'Child', value: 'child' },
                { label: 'Sibling', value: 'sibling' },
                { label: 'Family', value: 'family' },
                { label: 'Friend', value: 'friend' },
                { label: 'Colleague', value: 'colleague' },
                { label: 'Mentor', value: 'mentor' },
                { label: 'Other', value: 'other' },
              ],
              required: true,
            },
          ],
        },
        {
          name: 'notes',
          type: 'text',
        },
      ],
      labels: {
        plural: 'Relations',
        singular: 'Relation',
      },
    },
    {
      name: 'notes',
      type: 'textarea',
    },
  ],
  timestamps: true,
}
