import type { Payload } from 'payload'

import type { Footer, Header, Page } from '@/payload-types'

export type NavLocation = NonNullable<Page['navLocations']>[number]

export interface NavLink {
  href: string
  label: string
  openInNewTab: boolean
  source: 'extra' | 'page'
}

export type NavPageInput = Pick<Page, 'navLabel' | 'navLocations' | 'slug' | 'title'>

export interface SiteNavigation {
  footerGlobal: Footer | null
  footerLegal: NavLink[]
  footerMain: NavLink[]
  header: NavLink[]
  headerGlobal: Header | null
}

export interface BuildSiteNavigationArgs {
  footerGlobal?: Footer | null
  headerGlobal?: Header | null
  pages: ReadonlyArray<NavPageInput>
}

export interface GetTenantNavigationArgs {
  payload: Payload
  tenantId: number | string
}

export const formatPageHref = (slug: string): string => (slug === 'home' ? '/' : `/${slug}`)

export const buildSiteNavigation = ({
  footerGlobal = null,
  headerGlobal = null,
  pages,
}: BuildSiteNavigationArgs): SiteNavigation => {
  const header: NavLink[] = []
  const footerMain: NavLink[] = []
  const footerLegal: NavLink[] = []

  for (const page of pages) {
    const locations = page.navLocations
    if (!locations?.length) continue

    const trimmedLabel = page.navLabel?.trim()
    const link: NavLink = {
      href: formatPageHref(page.slug),
      label: trimmedLabel && trimmedLabel.length > 0 ? trimmedLabel : page.title,
      openInNewTab: false,
      source: 'page',
    }

    for (const location of new Set(locations)) {
      switch (location) {
        case 'header':
          header.push(link)
          break
        case 'footer-main':
          footerMain.push(link)
          break
        case 'footer-legal':
          footerLegal.push(link)
          break
        default: {
          const _exhaustive: never = location
          throw new Error(`Unhandled navigation location: ${String(_exhaustive)}`)
        }
      }
    }
  }

  for (const extra of headerGlobal?.extraLinks ?? []) {
    header.push({
      href: extra.url,
      label: extra.label,
      openInNewTab: Boolean(extra.openInNewTab),
      source: 'extra',
    })
  }

  for (const extra of footerGlobal?.extraLinks ?? []) {
    const link: NavLink = {
      href: extra.url,
      label: extra.label,
      openInNewTab: Boolean(extra.openInNewTab),
      source: 'extra',
    }
    const location = extra.location ?? 'footer-main'
    switch (location) {
      case 'footer-main':
        footerMain.push(link)
        break
      case 'footer-legal':
        footerLegal.push(link)
        break
      default: {
        const _exhaustive: never = location
        throw new Error(`Unhandled footer extra link location: ${String(_exhaustive)}`)
      }
    }
  }

  return {
    footerGlobal,
    footerLegal,
    footerMain,
    header,
    headerGlobal,
  }
}

export const getTenantNavigation = async ({
  payload,
  tenantId,
}: GetTenantNavigationArgs): Promise<SiteNavigation> => {
  const [pagesResult, headerResult, footerResult] = await Promise.all([
    payload.find({
      collection: 'pages',
      depth: 0,
      draft: false,
      limit: 0,
      overrideAccess: false,
      pagination: false,
      select: {
        _order: true,
        navLabel: true,
        navLocations: true,
        slug: true,
        title: true,
      },
      sort: '_order',
      where: {
        and: [
          {
            tenant: {
              equals: tenantId,
            },
          },
          {
            _status: {
              equals: 'published',
            },
          },
        ],
      },
    }),
    payload.find({
      collection: 'header',
      depth: 1,
      limit: 1,
      overrideAccess: false,
      pagination: false,
      where: {
        tenant: {
          equals: tenantId,
        },
      },
    }),
    payload.find({
      collection: 'footer',
      depth: 1,
      limit: 1,
      overrideAccess: false,
      pagination: false,
      where: {
        tenant: {
          equals: tenantId,
        },
      },
    }),
  ])

  return buildSiteNavigation({
    footerGlobal: footerResult.docs[0] ?? null,
    headerGlobal: headerResult.docs[0] ?? null,
    pages: pagesResult.docs,
  })
}
