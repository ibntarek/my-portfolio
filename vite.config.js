import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import fs from 'node:fs'
import path from 'node:path'
import site from './src/content/site.js'

const BLOG = path.resolve('src/content/blog')
const VIRTUAL = 'virtual:posts'

// Reads the front-matter of every src/content/blog/*.md at build time.
// The blog list gets a tiny index (no article text); each article's text is a separate lazy chunk.
function readPosts() {
  if (!fs.existsSync(BLOG)) return []
  return fs.readdirSync(BLOG).filter((f) => f.endsWith('.md') && !f.startsWith('_')).map((f) => {
    const raw = fs.readFileSync(path.join(BLOG, f), 'utf8')
    const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/)
    const meta = {}
    if (m) m[1].split(/\r?\n/).forEach((l) => { const i = l.indexOf(':'); if (i > 0) meta[l.slice(0, i).trim()] = l.slice(i + 1).trim().replace(/^["']|["']$/g, '') })
    const words = (m ? m[2] : raw).split(/\s+/).filter(Boolean).length
    return { slug: f.replace(/\.md$/, ''), ...meta, tags: meta.tags ? meta.tags.split(',').map((x) => x.trim()).filter(Boolean) : [], min: Math.max(1, Math.round(words / 200)) }
  }).filter((p) => p.title && p.date && !/^(true|yes|draft)$/i.test(p.draft || '')).sort((a, b) => b.date.localeCompare(a.date))
}

const blogPlugin = () => ({
  name: 'blog-index',
  resolveId: (id) => (id === VIRTUAL ? '\0' + VIRTUAL : null),
  load(id) { if (id === '\0' + VIRTUAL) return `export default ${JSON.stringify(readPosts())}` },
  handleHotUpdate({ file, server }) {
    if (!file.startsWith(BLOG)) return
    const mod = server.moduleGraph.getModuleById('\0' + VIRTUAL)
    if (mod) server.moduleGraph.invalidateModule(mod)
    server.ws.send({ type: 'full-reload' })
  },
  // Absolute og:image / canonical once site.url is set, and a sitemap with every article.
  transformIndexHtml(html) {
    const u = (site.url || '').replace(/\/$/, '')
    if (!u) return html
    return html.replace('content="/og-image.png"', `content="${u}/og-image.png"`)
      .replace('<meta property="og:type"', `<link rel="canonical" href="${u}/" />\n    <meta property="og:url" content="${u}/" />\n    <meta property="og:type"`)
  },
  generateBundle() {
    const u = (site.url || '').replace(/\/$/, '')
    if (!u) return
    const urls = ['/', '/blog', ...readPosts().map((p) => `/blog/${p.slug}`)]
    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((x) => `  <url><loc>${u}${x}</loc></url>`).join('\n')}\n</urlset>\n`
    this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: xml })
  },
})

// <link rel="preload"> for the few fonts the first screen needs (hashed file names are only known at build time)
const fontPreload = () => ({
  name: 'font-preload',
  transformIndexHtml: { order: 'post', handler(html, ctx) {
    if (!ctx.bundle) return html
    const want = [/anton-latin-400-normal/, /space-grotesk-latin-700-normal/, /inter-latin-400-normal/, /jetbrains-mono-latin-700-normal/]
    const tags = Object.keys(ctx.bundle).filter((f) => f.endsWith('.woff2') && want.some((r) => r.test(f)))
      .map((f) => ({ tag: 'link', attrs: { rel: 'preload', as: 'font', type: 'font/woff2', href: '/' + f, crossorigin: '' }, injectTo: 'head' }))
    return { html, tags }
  } },
})

export default defineConfig({
  plugins: [react(), tailwindcss(), blogPlugin(), fontPreload()],
  build: {
    // three.js is big on purpose: it is its own file and only downloaded for the 3D scenes
    chunkSizeWarningLimit: 650,
    rollupOptions: { output: { manualChunks: (id) => (id.includes('node_modules/three/') ? 'three' : undefined) } },
  },
})
