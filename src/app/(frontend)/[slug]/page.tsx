import type { Metadata } from 'next'
import { headers as getHeaders } from 'next/headers'
import { notFound } from 'next/navigation'
import { getPayload } from 'payload'
import React from 'react'

import { RenderBlocks } from '@/components/blocks'
import config from '@/payload.config'

type PageProps = {
  params: Promise<{
    slug: string
  }>
}

const findPageBySlug = async (slug: string) => {
  const headers = await getHeaders()
  const payload = await getPayload({ config: await config })
  const { user } = await payload.auth({ headers })

  const result = await payload.find({
    collection: 'pages',
    depth: 2,
    limit: 1,
    overrideAccess: false,
    user,
    where: {
      slug: {
        equals: slug,
      },
    },
  })

  return result.docs[0] ?? null
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const page = await findPageBySlug(slug)

  if (!page) {
    return {}
  }

  return {
    description: page.seo?.description ?? undefined,
    title: page.seo?.title ?? page.title,
  }
}

export default async function DynamicPage({ params }: PageProps) {
  const { slug } = await params
  const page = await findPageBySlug(slug)

  if (!page) {
    notFound()
  }

  return (
    <article className="page-container">
      <header className="page-header">
        <h1>{page.title}</h1>
      </header>
      <RenderBlocks blocks={page.layout} />
    </article>
  )
}
