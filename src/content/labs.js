// "Labs & Experiments" tab. One object per platform.
//   status: 'progress' | 'planned' | 'done'      icon: thm | portswigger | htb | juice
//   stats : small progress chips — { label, done, total? }  (label may be a string or { en, ar }). Edit the numbers as you solve more.
export default [
  { title: 'TryHackMe — Pre-Security', icon: 'thm', status: 'progress', url: 'https://tryhackme.com/p/zead.ibntarek',
    stats: [{ label: { en: 'Rooms completed', ar: 'غرف مكتملة' }, done: 6 }] },
  { title: 'PortSwigger Web Security Academy', icon: 'portswigger', status: 'progress', url: 'https://portswigger.net/web-security',
    stats: [{ label: 'SQL injection', done: 16, total: 18 }, { label: 'Access control', done: 13, total: 13 }, { label: 'SSRF', done: 1, total: 7 }] },
  { title: 'Hack The Box', icon: 'htb', status: 'progress', url: 'https://www.hackthebox.com' },
  { title: 'OWASP Juice Shop', icon: 'juice', status: 'planned', url: 'https://owasp.org/www-project-juice-shop/' },
]
