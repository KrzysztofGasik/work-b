import { createHash } from 'node:crypto'
import { writeFile } from 'node:fs/promises'
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js'

const wiki = 'workshop'
const page = 'openwiki/week-policy.md'
const section = 'finance-week'
// Exact section bytes from the maintainer's RC1 policy, without trailing whitespace.
const expected = '6c6ee4b292a00a3413947fd050314df3e6604161433eb5a837c57f8ffd7a9096'
const client = new Client({ name: 'openwiki-image-build', version: '1.0.0' })
const transport = new StreamableHTTPClientTransport(new URL('https://rezerwo-wiki.kuba-f85.workers.dev/mcp'), {
  requestInit: { redirect: 'error' },
})

try {
  await client.connect(transport)
  const result = await client.callTool({ name: 'openwiki_read', arguments: { wiki, page, sections: [section] } })
  const verified = result.structuredContent
  if (result.isError || verified?.wiki !== wiki || verified.page !== page || verified.sections?.length !== 1
    || verified.sections[0].section !== section || typeof verified.sections[0].content !== 'string') {
    throw new Error('Hosted OpenWiki did not return the approved section')
  }
  const policy = verified.sections[0].content
  if (createHash('sha256').update(policy).digest('hex') !== expected) {
    throw new Error('Hosted OpenWiki section does not match the pinned SHA-256')
  }
  await writeFile(new URL('./week-policy.md', import.meta.url), policy)
  console.log('Verified approved OpenWiki section')
} finally {
  await client.close()
}
