import type { Block } from 'payload'

export const ContactSection: Block = {
  slug: 'contactSection',
  interfaceName: 'ContactSectionBlock',
  labels: {
    singular: 'Contact Section',
    plural: 'Contact Sections',
  },
  fields: [
    {
      name: 'heading',
      type: 'text',
      required: true,
    },
    {
      name: 'description',
      type: 'textarea',
    },
    {
      name: 'submitLabel',
      type: 'text',
      defaultValue: 'Send Message',
    },
    {
      name: 'recipientEmail',
      type: 'email',
    },
    {
      name: 'successMessage',
      type: 'textarea',
      defaultValue: 'Thank you! Your message has been received.',
    },
  ],
}
