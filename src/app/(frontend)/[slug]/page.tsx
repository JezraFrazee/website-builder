import type { Metadata } from 'next'
import { headers as getHeaders } from 'next/headers'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getPayload } from 'payload'
import React from 'react'

import { extractTenantID } from '@/access/tenantAccess'
import { RenderBlocks } from '@/components/blocks'
import config from '@/payload.config'
import { getTenantNavigation } from '@/utilities/navigation'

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

  const tenantId = extractTenantID(page.tenant)
  const navigation =
    tenantId != null
      ? await getTenantNavigation({
          payload: await getPayload({ config: await config }),
          tenantId,
        })
      : null

  const hasHeader = Boolean(
    navigation &&
    (navigation.header.length > 0 ||
      navigation.headerGlobal?.logoText ||
      navigation.headerGlobal?.ctaButton?.label),
  )
  const hasFooter = Boolean(
    navigation &&
    (navigation.footerMain.length > 0 ||
      navigation.footerLegal.length > 0 ||
      navigation.footerGlobal?.tagline ||
      navigation.footerGlobal?.copyrightText),
  )

  return (
    <div className="page-container">
      {hasHeader && navigation && (
        <header className="site-header">
          {navigation.headerGlobal?.logoText && (
            <Link className="site-header__brand" href="/">
              {navigation.headerGlobal.logoText}
            </Link>
          )}
          {navigation.header.length > 0 && (
            <nav aria-label="Primary navigation" className="site-nav">
              {navigation.header.map((item) => (
                <a
                  href={item.href}
                  key={`${item.source}:${item.href}:${item.label}`}
                  rel={item.openInNewTab ? 'noopener noreferrer' : undefined}
                  target={item.openInNewTab ? '_blank' : undefined}
                >
                  {item.label}
                </a>
              ))}
            </nav>
          )}
          {navigation.headerGlobal?.ctaButton?.label && navigation.headerGlobal.ctaButton.url && (
            <a
              className="site-header__cta"
              href={navigation.headerGlobal.ctaButton.url}
              rel={
                navigation.headerGlobal.ctaButton.openInNewTab ? 'noopener noreferrer' : undefined
              }
              target={navigation.headerGlobal.ctaButton.openInNewTab ? '_blank' : undefined}
            >
              {navigation.headerGlobal.ctaButton.label}
            </a>
          )}
        </header>
      )}
      <article>
        <header className="page-header">
          <h1>{page.title}</h1>
        </header>
        <RenderBlocks blocks={page.layout} />
      </article>
      {hasFooter && navigation && (
        <footer className="site-footer">
          {navigation.footerGlobal?.tagline && <p>{navigation.footerGlobal.tagline}</p>}
          {navigation.footerMain.length > 0 && (
            <nav aria-label="Footer navigation" className="site-nav">
              {navigation.footerMain.map((item) => (
                <a
                  href={item.href}
                  key={`${item.source}:${item.href}:${item.label}`}
                  rel={item.openInNewTab ? 'noopener noreferrer' : undefined}
                  target={item.openInNewTab ? '_blank' : undefined}
                >
                  {item.label}
                </a>
              ))}
            </nav>
          )}
          {navigation.footerLegal.length > 0 && (
            <nav aria-label="Legal navigation" className="site-nav site-nav--legal">
              {navigation.footerLegal.map((item) => (
                <a
                  href={item.href}
                  key={`${item.source}:${item.href}:${item.label}`}
                  rel={item.openInNewTab ? 'noopener noreferrer' : undefined}
                  target={item.openInNewTab ? '_blank' : undefined}
                >
                  {item.label}
                </a>
              ))}
            </nav>
          )}
          {navigation.footerGlobal?.copyrightText && (
            <p className="site-footer__copyright">{navigation.footerGlobal.copyrightText}</p>
          )}
        </footer>
      )}
    </div>
  )
}
