// "First time" entrance animations: each section plays its special entrance once per visit (until the page is reloaded).
const seen = new Set()
export const firstTime = (id) => !seen.has(id) && (seen.add(id), true)
