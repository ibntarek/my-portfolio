// Add a project = add one object.  icon: writeups | method | tool
export default [
  { title: 'Security Writeups', icon: 'writeups', status: 'progress', url: 'https://github.com/ibntarek',
    tags: ['sqli', 'access-control', 'ssrf', 'burp'],
    desc: { en: 'Step-by-step notes for every lab I finish: the vulnerability, how I found it, and how to fix it.', ar: 'ملاحظات خطوة بخطوة لكل معمل أنهيه: الثغرة، وكيف وصلت إليها، وكيف تُعالَج.' },
    points: { en: ['One folder per vulnerability class', 'Same template for every note'], ar: ['مجلد لكل نوع من الثغرات', 'قالب موحّد لكل ملاحظة'] } },
  { title: 'Methodology & Cheat Sheets', icon: 'method', status: 'progress', url: 'https://github.com/ibntarek',
    tags: ['recon', 'checklist', 'subfinder', 'httpx', 'ffuf', 'nuclei'],
    desc: { en: 'My testing methodology in plain files: a recon checklist, how to test each vulnerability, and the commands of the tools I learn.', ar: 'منهجيتي في الفحص بملفات واضحة: قائمة استطلاع، وطريقة اختبار كل ثغرة، وأوامر الأدوات التي أتعلمها.' },
    points: { en: ['Recon checklist', 'Per-vulnerability testing steps'], ar: ['قائمة الاستطلاع', 'خطوات اختبار لكل ثغرة'] } },
  { title: 'Security Headers Checker', icon: 'tool', status: 'planned', url: 'https://github.com/ibntarek',
    tags: ['python', 'http', 'csp', 'hsts'],
    desc: { en: 'A small Python command-line tool that checks a site’s HTTP security headers and prints a short report.', ar: 'أداة سطر أوامر صغيرة بلغة Python تفحص ترويسات الأمان في HTTP وتطبع تقريراً مختصراً.' },
    points: { en: ['Checks CSP, HSTS, X-Frame-Options', 'Simple pass / warn report'], ar: ['تفحص CSP وHSTS وX-Frame-Options', 'تقرير مبسّط (سليم / تحذير)'] } },
]
