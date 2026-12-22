// Writes a markdown copy next to every built page (dist/themes.html gets
// dist/themes.md). functions/_middleware.js serves it to clients that ask for
// markdown. next.config.mjs runs this once the build has finished.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'
import TurndownService from 'turndown'

const SITE = 'https://doc.tweakit.today'
const dist = fileURLToPath(new URL('../dist/', import.meta.url))

const turndown = new TurndownService({
  headingStyle: 'atx',
  codeBlockStyle: 'fenced',
  bulletListMarker: '-',
})

const hasClass = (node, name) => (node.getAttribute('class') ?? '').split(/\s+/).includes(name)

turndown.remove(['button', 'script', 'style'])

// Navigation around the page text: the breadcrumb, the previous/next links
// and the permalink on each heading.
turndown.addRule('navigation', {
  filter: (node) =>
    hasClass(node, 'nextra-breadcrumb') ||
    hasClass(node, 'subheading-anchor') ||
    hasClass(node, 'print:_hidden'),
  replacement: () => '',
})

turndown.addRule('video', {
  filter: 'video',
  replacement: (_, node) => `\n\n[Video](${node.getAttribute('src')})\n\n`,
})

function decode(text) {
  const entities = { amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'", '#x27': "'" }
  return text.replace(/&(amp|lt|gt|quot|#39|#x27);/g, (_, name) => entities[name])
}

function toMarkdown(html, pageUrl) {
  const title = html.match(/<title[^>]*>([^<]*)<\/title>/)?.[1]
  const description = html.match(/<meta\s+name="description"\s+content="([^"]*)"/)?.[1]
  const main = html.match(/<main[\s>][\s\S]*<\/main>/)?.[0]
  if (!title || !main) throw new Error(`No <title> or <main> in ${pageUrl}`)

  // Links and images must still work when the markdown is read elsewhere.
  const absolute = main.replace(
    /(\s(?:href|src)=")([/#][^"]*)"/g,
    (_, attribute, path) => `${attribute}${new URL(decode(path), pageUrl)}"`,
  )

  return [
    '---',
    `title: ${JSON.stringify(decode(title))}`,
    ...(description ? [`description: ${JSON.stringify(decode(description))}`] : []),
    `url: ${pageUrl}`,
    '---',
    '',
    turndown.turndown(absolute),
    '',
  ].join('\n')
}

export function writeMarkdownPages() {
  const pages = readdirSync(dist, { recursive: true }).filter(
    (file) => file.endsWith('.html') && file !== '404.html',
  )
  for (const file of pages) {
    const path = file.replaceAll('\\', '/').replace(/(^index)?\.html$/, '')
    const html = readFileSync(join(dist, file), 'utf8')
    writeFileSync(join(dist, file.replace(/\.html$/, '.md')), toMarkdown(html, `${SITE}/${path}`))
  }
  console.log(`Wrote ${pages.length} markdown pages`)
}
