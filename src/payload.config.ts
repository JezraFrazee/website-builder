import { sqliteAdapter } from '@payloadcms/db-sqlite'
import { mcpPlugin } from '@payloadcms/plugin-mcp'
import { multiTenantPlugin } from '@payloadcms/plugin-multi-tenant'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { sharpTransformer } from '@payloadcms/transformer-sharp'
import path from 'path'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'url'

import { isSuperAdmin } from './access/isSuperAdmin'
import { ContactInfo } from './collections/ContactInfo'
import { Contacts } from './collections/Contacts'
import { FAQs } from './collections/FAQs'
import { Folders } from './collections/Folders'
import { Footer } from './collections/Footer'
import { Header } from './collections/Header'
import { Media } from './collections/Media'
import { Pages } from './collections/Pages'
import { Projects } from './collections/Projects'
import { Redirects } from './collections/Redirects'
import { SiteMetadata } from './collections/SiteMetadata'
import { Tags } from './collections/Tags'
import { Tasks } from './collections/Tasks'
import { Tenants } from './collections/Tenants'
import { Testimonials } from './collections/Testimonials'
import { Users } from './collections/Users'
import { getAllowedOrigins, getServerURL } from './utilities/serverURL'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

const serverURL = getServerURL()
const allowedOrigins = getAllowedOrigins()

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
  },
  collections: [
    Users,
    Tenants,
    Pages,
    Redirects,
    FAQs,
    Testimonials,
    Media,
    Folders,
    Tags,
    Contacts,
    Projects,
    Tasks,
    Header,
    Footer,
    ContactInfo,
    SiteMetadata,
  ],
  cors: [...allowedOrigins],
  csrf: [...allowedOrigins],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  serverURL,
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: sqliteAdapter({
    client: {
      url: process.env.DATABASE_URL || '',
    },
  }),
  localization: {
    locales: [{ code: 'en', label: 'English' }],
    fallback: true,
    defaultLocale: 'en',
  },
  plugins: [
    multiTenantPlugin({
      collections: {
        faqs: {},
        pages: {},
        redirects: {},
        testimonials: {},
        header: {
          isGlobal: true,
        },
        footer: {
          isGlobal: true,
        },
        'contact-info': {
          isGlobal: true,
        },
        'site-metadata': {
          isGlobal: true,
        },
      },
      tenantsArrayField: {
        includeDefaultField: true,
        rowFields: [
          {
            name: 'roles',
            type: 'select',
            defaultValue: ['tenant-viewer'],
            hasMany: true,
            options: [
              { label: 'Tenant Admin', value: 'tenant-admin' },
              { label: 'Tenant Editor', value: 'tenant-editor' },
              { label: 'Tenant Viewer', value: 'tenant-viewer' },
            ],
            required: true,
            saveToJWT: true,
          },
        ],
      },
      userHasAccessToAllTenants: (user) => isSuperAdmin(user),
    }),
    mcpPlugin({
      access: ({ req }) => Boolean(req.user),
      collections: {
        users: {
          tools: {
            create: false,
            delete: false,
            update: false,
          },
        },
      },
      mcp: {
        serverOptions: {
          serverInfo: {
            name: 'website-builder',
          },
        },
      },
    }),
  ],
  upload: {
    transformers: [sharpTransformer()],
  },
})
