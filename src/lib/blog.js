// Blog data. The list comes from a build-time index (see vite.config.js → virtual:posts): only front-matter,
// so the main bundle stays small however many articles exist. An article's text loads when it is opened.
import index from 'virtual:posts'

export const posts = index   // newest first
export const CATEGORIES = ['networks', 'web', 'crypto', 'vulns', 'os', 'other']
// An article whose category is missing or unknown is listed under "Other".
export const catOf = (p) => (CATEGORIES.includes(p.category) ? p.category : 'other')
export const PLATFORMS = { thm: 'TryHackMe', portswigger: 'PortSwigger', htb: 'Hack The Box', juice: 'Juice Shop' }

const bodies = import.meta.glob('../content/blog/*.md', { query: '?raw', import: 'default' })
export async function loadBody(slug) {
  const load = bodies[`../content/blog/${slug}.md`]
  if (!load) return null
  return (await load()).replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, '')
}
export const dateText = (d, lang) => new Date(d + 'T00:00:00').toLocaleDateString(lang === 'ar' ? 'ar-u-nu-latn' : 'en-GB', { year: 'numeric', month: 'short', day: 'numeric' })

// Vulnerability types (second-level filter, only under the "Vulnerabilities" category). Use the id in a post's `type:` front-matter.
// Technical names stay in English in both languages; 'other' is translated.
export const TYPES = [
  { id: 'sqli', label: 'SQL Injection' },
  { id: 'bac', label: 'Broken Access Control' },
  { id: 'ssrf', label: 'SSRF' },
  { id: 'csrf', label: 'CSRF' },
  { id: 'xss', label: 'XSS' },
  { id: 'cmdi', label: 'Command Injection' },
  { id: 'other', label: null },
]
