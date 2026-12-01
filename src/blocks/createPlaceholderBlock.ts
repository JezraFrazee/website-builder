import type { Block } from 'payload'

type PlaceholderBlockOptions = {
  interfaceName: string
  note?: string
  plural: string
  singular: string
  slug: string
}

export const createPlaceholderBlock = ({
  interfaceName,
  note,
  plural,
  singular,
  slug,
}: PlaceholderBlockOptions): Block => ({
  slug,
  interfaceName,
  labels: {
    singular,
    plural,
  },
  fields: [
    {
      name: 'heading',
      type: 'text',
      admin: {
        description: note ?? `Placeholder for the ${singular} block.`,
      },
    },
    {
      name: 'description',
      type: 'textarea',
      admin: {
        description: 'Optional placeholder copy or implementation notes.',
      },
    },
  ],
})
