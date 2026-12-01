import React from 'react'

export type PlaceholderBlockProps = {
  blockName?: string | null
  blockType: string
  children?: React.ReactNode
  description?: string | null
  heading?: string | null
  isPlaceholder?: boolean
  label: string
}

export const PlaceholderBlock: React.FC<PlaceholderBlockProps> = ({
  blockName,
  blockType,
  children,
  description,
  heading,
  isPlaceholder = true,
  label,
}) => {
  return (
    <section
      className="block-section"
      data-block-name={blockName ?? undefined}
      data-block-placeholder={isPlaceholder ? 'true' : 'false'}
      data-block-type={blockType}
    >
      <div className="block-section__header">
        <span className="block-section__badge">{label}</span>
        {isPlaceholder ? <span className="block-section__tag">Placeholder</span> : null}
      </div>
      {heading ? <h2 className="block-section__heading">{heading}</h2> : null}
      {description ? <p className="block-section__description">{description}</p> : null}
      {children}
    </section>
  )
}
