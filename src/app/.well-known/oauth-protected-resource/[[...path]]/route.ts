import config from '@payload-config'
import { oauthProtectedResourceHandler } from '@payloadcms/plugin-mcp'

export const GET = oauthProtectedResourceHandler({ config })
