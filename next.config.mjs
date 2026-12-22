import { readdirSync, writeFileSync } from 'node:fs'
import nextra from 'nextra'
import { PHASE_PRODUCTION_BUILD } from 'next/constants.js'
import { writeMarkdownPages } from './scripts/markdown-pages.mjs'

const SITE = 'https://doc.tweakit.today'

// The URL path of every page under pages/ (index.mdx is the folder itself).
function pagePaths(folder, base = '') {
    return readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
        if (entry.isDirectory()) {
            return pagePaths(new URL(`${entry.name}/`, folder), `${base}/${entry.name}`)
        }
        if (!entry.name.endsWith('.mdx')) return []
        const name = entry.name.slice(0, -'.mdx'.length)
        return [name === 'index' ? base || '/' : `${base}/${name}`]
    })
}

// Search engines read the list of pages from /sitemap.xml (see public/robots.txt).
function writeSitemap() {
    const urls = pagePaths(new URL('./pages/', import.meta.url))
        .sort()
        .map((path) => `  <url><loc>${SITE}${path}</loc></url>`)
    writeFileSync(
        new URL('./public/sitemap.xml', import.meta.url),
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`
    )
}

// Next.js has no hook for "the export is done", so write the markdown pages as
// the build process exits. This stays here, not in the package.json script,
// because Cloudflare runs `next build` directly.
let markdownScheduled = false
function writeMarkdownAfterBuild() {
    // The build also loads this file in its worker processes, which have a parent to talk to.
    if (markdownScheduled || process.send) return
    markdownScheduled = true
    process.on('exit', (code) => {
        if (code === 0) writeMarkdownPages()
    })
}

const nextConfig = {
    output: 'export',
    images: {
        unoptimized: true // mandatory, otherwise won't export
    },
    // Optional: Change the output directory `out` -> `dist`
    distDir: "dist"
}
// const nextConfig = {};

const withNextra = nextra({
    theme: 'nextra-theme-docs',
    themeConfig: './theme.config.jsx'
})

export default function config(phase) {
    if (phase === PHASE_PRODUCTION_BUILD) {
        writeSitemap()
        writeMarkdownAfterBuild()
    }
    return withNextra(nextConfig)
}
