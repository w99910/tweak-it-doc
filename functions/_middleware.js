// Cloudflare Pages runs this before serving a page. Clients that ask for
// markdown (Accept: text/markdown), such as AI agents, get the .md copy that
// scripts/markdown-pages.mjs writes next to each page. Browsers get the HTML.

// The q value a client gives to exactly this type, or 0 if it isn't listed.
// Wildcards don't count, because every browser sends */*.
function preference(accept, type) {
  for (const entry of accept.toLowerCase().split(',')) {
    const [name, ...params] = entry.split(';').map((part) => part.trim())
    if (name !== type) continue
    const q = params.find((param) => param.startsWith('q='))
    return q ? Number(q.slice(2)) || 0 : 1
  }
  return 0
}

function prefersMarkdown(request) {
  const accept = request.headers.get('Accept') ?? ''
  const markdown = preference(accept, 'text/markdown')
  return markdown > 0 && markdown >= preference(accept, 'text/html')
}

// Tells caches to keep the HTML and markdown versions apart.
function variesOnAccept(response) {
  const copy = new Response(response.body, response)
  copy.headers.append('Vary', 'Accept')
  return copy
}

export async function onRequest({ request, env, next }) {
  const isRead = request.method === 'GET' || request.method === 'HEAD'

  if (isRead && prefersMarkdown(request)) {
    const url = new URL(request.url)
    const path = url.pathname.replace(/\.html$/, '').replace(/\/$/, '')
    url.pathname = `${path || '/index'}.md`
    const markdown = await env.ASSETS.fetch(new Request(url, request))
    if (markdown.ok || markdown.status === 304) {
      const response = variesOnAccept(markdown)
      response.headers.set('Content-Type', 'text/markdown; charset=utf-8')
      return response
    }
  }

  const response = await next()
  const isPage = response.headers.get('Content-Type')?.startsWith('text/html')
  // A 304 has no Content-Type, but caches still need to see Vary on it.
  return isPage || response.status === 304 ? variesOnAccept(response) : response
}
