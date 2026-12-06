// Personal info & links. A link left empty ('') shows its icon dimmed and not clickable.
export default {
  name: { en: 'Zead Ibn Tarek', ar: 'زياد بن طارق' },
  title: { en: 'Zead Ibn Tarek — Portfolio', ar: 'زياد بن طارق — الأمن السيبراني' }, // browser-tab title of the home page (and the search-result title)
  url: 'https://zead-portfolio.pages.dev',   // change to your own domain if you get one — drives the sitemap, canonical link and absolute og:image
  portfolioLabel: 'Portfolio — Zead Ibn Tarek', // small text in the corner of the menu page
  // Hero sentences: typed one after another, each fades out before the next. Language follows the site.
  taglines: {
    en: [
      "Security is not a destination; it's a mindset.",
      'In a world of constant threats, curiosity is my greatest tool.',
      "What you don't see can compromise what you trust.",
    ],
    ar: [
      'الأمن ليس وجهةً نصل إليها، بل هو عقليةٌ نتبناها.',
      'في عالمٍ يعجّ بالتهديدات المستمرة، يظلّ الفضول أعظم أدواتي.',
      'ما لا تراه قد يزعزع أمان ما تثق به.',
    ],
  },
  links: {
    github: 'https://github.com/ibntarek',
    linkedin: 'https://www.linkedin.com/in/zead-ibntarek',
    email: 'zead.ibntarek@gmail.com', // opens a new email addressed to you (mailto:)
    cv: '/Zead-Ibn-Tarek-CV.pdf',     // file lives in /public
  },
  // Comments & reactions under each article (Giscus = GitHub Discussions), values from https://giscus.app.
  // While repoId is empty the comment box shows a "coming soon" note.
  giscus: { repo: 'ibntarek/my-portfolio', repoId: 'R_kgDOV_MUlQ', category: 'Blog', categoryId: 'DIC_kwDOV_MUlc4DMK20' },
}
