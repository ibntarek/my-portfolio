import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Download } from 'lucide-react'

// Fingerprint paths: lucide "fingerprint-pattern" (ISC licence), drawn one by one with stroke-dashoffset (pathLength = 1 makes every path draw at the same pace)
const FP = [
  'M12 10a2 2 0 0 0-2 2c0 1.02-.1 2.51-.26 4', 'M14 13.12c0 2.38 0 6.38-1 8.88', 'M17.29 21.02c.12-.6.43-2.3.5-3.02',
  'M2 12a10 10 0 0 1 18-6', 'M2 16h.01', 'M21.8 16c.2-2 .131-5.354 0-6', 'M5 19.5C5.5 18 6 15 6 12a6 6 0 0 1 .34-2',
  'M8.65 22c.21-.66.45-1.32.57-2', 'M9 6.8a6 6 0 0 1 9 5.2v2',
]
const SCAN_MS = 4000   // morph → trace → live scan, then the file is saved
const DONE_MS = 1500   // the check mark stays, then the circle opens back into the button
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
// iPhone / iPad (Safari and every iOS browser) only allow a download that starts inside the tap itself — a download started after a delay is silently dropped.
const isIOS = () => /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)

// Download button with a fingerprint "scan": click → the pill closes into a circle, the print is traced and scanned (~4 s), a check pops and the CV downloads.
// Real <button> (keyboard + screen reader friendly). Desktop / Android: the file is fetched while the animation plays and saved when it ends. iOS: saved at the tap (see isIOS).
export default function CvButton({ href, className = '' }) {
  const { t } = useTranslation()
  const [state, setState] = useState('idle')   // idle → scan → done → idle
  const [size, setSize] = useState(null)       // the pill's own size, kept while it is a circle so it can grow back
  const btn = useRef(null)
  const alive = useRef(true)
  useEffect(() => () => { alive.current = false }, [])

  const save = (blob) => {
    const a = document.createElement('a')
    const url = blob ? URL.createObjectURL(blob) : href
    a.href = url; a.download = href.split('/').pop() || 'CV.pdf'; a.rel = 'noopener'
    document.body.appendChild(a); a.click(); a.remove()
    if (blob) setTimeout(() => URL.revokeObjectURL(url), 4000)
  }

  const run = async () => {
    if (state !== 'idle') return
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches   // the site switches animations off for these visitors: skip the show, keep the download
    const r = btn.current.getBoundingClientRect()
    setSize({ w: r.width, h: r.height })
    const ios = isIOS()
    if (ios) save(null)   // iOS: the download starts right now, inside the tap; the scan plays while the file arrives
    const file = ios ? null : fetch(href).then((x) => (x.ok ? x.blob() : null)).catch(() => null)
    await new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res)))
    setState('scan')
    await wait(reduce ? 400 : SCAN_MS)
    const blob = await file
    if (!alive.current) return
    if (!ios) save(blob)   // other browsers: the file is saved when the scan ends
    setState('done')
    await wait(reduce ? 600 : DONE_MS)
    if (!alive.current) return
    setState('idle')
    await wait(650)
    if (alive.current) setSize(null)
  }

  const busy = state !== 'idle'
  return (
    <div className="cv-holder mt-8" style={size ? { height: size.h } : undefined}>
      <button ref={btn} type="button" onClick={run} data-state={state} aria-busy={state === 'scan'} aria-disabled={busy}
        style={size ? { '--w': size.w + 'px', '--h': size.h + 'px' } : undefined}
        className={`btn btn-primary cv-btn ${className}`}>
        <span className="cv-label">{t('hero.cv')}<Download className="btn-ico btn-ico--down size-4" aria-hidden /></span>
        <span className="cv-fp" aria-hidden>
          <svg viewBox="0 0 24 24" aria-hidden>
            <g className="cv-track">{FP.map((d, i) => <path key={i} d={d} pathLength="1" style={{ '--i': i }} />)}</g>
            <g className="cv-live">{FP.map((d, i) => <path key={i} d={d} pathLength="1" style={{ '--i': i }} />)}</g>
          </svg>
          <span className="cv-bar" />
        </span>
        <span className="cv-ok" aria-hidden><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" pathLength="1" /></svg></span>
        <span className="sr-only" role="status" aria-live="polite">{state === 'scan' ? t('contact.cvScan') : state === 'done' ? t('contact.cvDone') : ''}</span>
      </button>
    </div>
  )
}
