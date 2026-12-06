// Expertise ring + legend. One object per group (= one ring segment). Edit freely.
// status: 'done' = practiced · 'learning' = studying now · 'basic' = fundamentals only
// Group names and quotes live in locales/*.json under expertise.<group> / expertise.quote.<group>.
// New group? add an icon for it in META at the top of components/sections/Expertise.jsx.
export default [
  { group: 'foundations', items: [
    { name: 'Linux (Ubuntu) & CLI', status: 'done' },
    { name: 'Virtual Machines', status: 'done' },
    { name: 'IP addressing', status: 'done' },
    { name: 'Ports & Protocols', status: 'done' },
    { name: 'Firewalls & IDS/IPS', status: 'done' },
    { name: 'HTTP & Web architecture', status: 'done' },
    { name: 'Encoding & Hashing', status: 'done' },
    { name: 'Symmetric & Asymmetric Encryption', status: 'done' },
    { name: 'TLS / HTTPS', status: 'done' },
  ] },
  { group: 'programming', items: [
    { name: 'Python', status: 'done' },
    { name: 'Git & GitHub', status: 'done' },
    { name: 'JavaScript', status: 'learning' },
    { name: 'HTML & CSS', status: 'basic' },
  ] },
  { group: 'vulns', items: [
    { name: 'SQL Injection', status: 'done' },
    { name: 'Broken Access Control (IDOR)', status: 'done' },
    { name: 'SSRF', status: 'basic' },
    { name: 'Command Injection', status: 'learning' },
    { name: 'CSRF', status: 'learning' },
    { name: 'Authentication', status: 'learning' },
    { name: 'XSS', status: 'learning' },
    { name: 'Security Misconfig', status: 'learning' },
  ] },
  { group: 'tools', items: [
    { name: 'Burp Suite', status: 'done' },
    { name: 'Docker', status: 'basic' },
    { name: 'Subdomain Enumeration', status: 'learning' },
    { name: 'Content Discovery', status: 'learning' },
    { name: 'HTTP Probing & Crawling', status: 'learning' },
    { name: 'Port Scanning', status: 'learning' },
  ] },
]
