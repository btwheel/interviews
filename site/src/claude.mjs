import { join } from 'node:path'
import { prompt } from '../../lib/locales.mjs'
import { ROOT } from '../../lib/paths.mjs'

// MCP_URL is the public address of the MCP server. Without it the site runs on the reader's own machine and Claude starts the server itself.
export const url = process.env.MCP_URL
export const local = !url
const name = 'break-the-wheel'
const command = url
  ? `claude mcp add --scope user --transport http ${name} ${url}`
  : `claude mcp add --scope user ${name} -- node "${join(ROOT, 'platform', 'server.mjs')}" --stdio`

export const connectPrompt = (lang) => prompt('connect-claude', lang, { name, command })
export const firstMessage = (lang) => prompt('first-message', lang, { name })
export const shapePrompt = (lang) => prompt('shape-claude', lang)
export const choosePrompt = (lang) => prompt('choose-business', lang)
