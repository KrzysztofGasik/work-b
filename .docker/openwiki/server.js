import { readFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { pathToFileURL } from 'node:url'
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js'
import { z } from 'zod'

const wiki = 'workshop'
const page = 'openwiki/week-policy.md'
const section = 'finance-week'
const localHost = /^(?:localhost|127\.0\.0\.1|\[::1\]|openwiki)(?::[0-9]{1,5})?$/i
const policy = await readFile(new URL('./week-policy.md', import.meta.url), 'utf8')

const text = (value) => ({ content: [{ type: 'text', text: value }] })
const keywords = (value) => (value.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []).map(term => {
  if (/^(?:week|tydzień|tygodnia|tygodniu|tygodniem)$/.test(term)) return 'week'
  if (/^(?:finance|financial|finansowy|finansowego|finansowym)$/.test(term)) return 'finance'
  return term
})

function createMcpServer() {
  const server = new McpServer({ name: 'openwiki', version: '1.0.0' })
  server.registerTool('openwiki_search', {
    description: 'Search for pages in the workshop wiki (for example, Finance week).',
    inputSchema: z.strictObject({ wiki: z.literal(wiki).optional(), query: z.string().trim().min(1) }),
  }, ({ query }) => {
    const terms = keywords(query)
    const topic = (terms.includes('finance') && terms.includes('week'))
      || terms.some((term, index) => term === 'week' && terms[index + 1] === 'policy')
    return text(topic
      ? 'Finance week policy — wiki: workshop, page: openwiki/week-policy.md, section: finance-week'
      : 'No matching pages.')
  })
  server.registerTool('openwiki_read', {
    description: 'Read a workshop wiki page or selected sections by section ID.',
    inputSchema: z.strictObject({
      wiki: z.literal(wiki),
      page: z.literal(page),
      sections: z.tuple([z.literal(section)]).optional(),
    }),
  }, () => text(policy))
  return server
}

export function createOpenWikiServer() {
  return createServer(async (req, res) => {
    const { host, origin } = req.headers
    if (!localHost.test(host ?? '') || (origin !== undefined && origin !== 'http://' + host)) {
      res.writeHead(403).end('Forbidden')
      return
    }

    if (req.url === '/health' && req.method === 'GET') {
      res.writeHead(200, { 'Content-Type': 'application/json' }).end('{"status":"ok"}')
      return
    }
    if (req.url !== '/mcp') {
      res.writeHead(404).end('Not found')
      return
    }
    if (req.method !== 'POST') {
      res.writeHead(405, { Allow: 'POST' }).end('Method not allowed')
      return
    }

    // A stateless transport handles exactly one request and requires no session store.
    const server = createMcpServer()
    const transport = new StreamableHTTPServerTransport({ enableJsonResponse: true })
    try {
      await server.connect(transport)
      await transport.handleRequest(req, res)
    } catch (error) {
      console.error('OpenWiki MCP request failed:', error)
      if (!res.headersSent) res.writeHead(500).end('Internal server error')
      else res.destroy()
    } finally {
      await server.close()
    }
  })
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const host = process.env.HOST ?? '127.0.0.1'
  createOpenWikiServer().listen(8787, host, () => {
    console.log('OpenWiki listening on http://' + host + ':8787/mcp')
  })
}
