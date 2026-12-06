import { THM, HTB, PS } from './platformPaths'
import juice from '../../assets/platform/juice-shop.webp'
import oscp from '../../assets/platform/oscp.webp'

// One icon per platform, always in its natural brand colours (both themes).
// juice / oscp are full-colour images; thm / htb / portswigger are vectors.
const RASTER = { juice, oscp }

export default function PlatformIcon({ name, className = 'size-7' }) {
  if (RASTER[name]) return <img src={RASTER[name]} alt="" aria-hidden className={`${className} object-contain`} loading="lazy" decoding="async" />
  const common = { className, 'aria-hidden': true }
  if (name === 'thm') return (
    <svg {...common} viewBox={THM.vb}><g transform={THM.t}>{THM.p.map(([red, d], i) => <path key={i} d={d} fill={red ? '#C31013' : '#7C8794'} />)}</g></svg>
  )
  if (name === 'htb') return <svg {...common} viewBox={HTB.vb}><path d={HTB.d} fill="#9FEF00" /></svg>
  if (name === 'portswigger') return <svg {...common} viewBox={PS.vb}><path d={PS.d} fill="#FF6633" /></svg>
  return null
}
