import type { Block } from 'payload'

import { CallToAction } from './CallToAction'
import { ContactSection } from './ContactSection'
import { Content } from './Content'
import { FAQSection } from './FAQSection'
import { Features } from './Features'
import { Hero } from './Hero'
import { MediaBlock } from './MediaBlock'
import { TestimonialsSection } from './TestimonialsSection'

export const pageBlocks: Block[] = [
  Hero,
  Content,
  Features,
  CallToAction,
  FAQSection,
  TestimonialsSection,
  MediaBlock,
  ContactSection,
]

export {
  CallToAction,
  ContactSection,
  Content,
  FAQSection,
  Features,
  Hero,
  MediaBlock,
  TestimonialsSection,
}
