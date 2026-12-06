import { useTheme } from '../../lib/theme'

export default function ThemeToggle() {
  const [t, toggle] = useTheme()
  const dark = t === 'dark'
  return (
    <button dir="ltr" onClick={toggle} role="switch" aria-checked={!dark} aria-label="Toggle light/dark theme"
      className="ctl group relative h-10 w-[66px] sm:h-11 sm:w-[78px] rounded-full p-0"
      style={{ boxShadow: `0 0 18px ${dark ? 'color-mix(in srgb, var(--primary) 40%, transparent)' : 'color-mix(in srgb, var(--accent) 55%, transparent)'}` }}>
      <span className={`absolute left-[3px] top-[3px] grid size-8 place-items-center sm:size-9 rounded-full border-2 bg-bg transition-[translate,scale,border-color] duration-300 ease-[cubic-bezier(.3,1.5,.5,1)] group-active:scale-90 ${dark ? '' : 'translate-x-[26px] sm:translate-x-[34px]'}`}
        style={{ borderColor: dark ? 'var(--primary)' : 'var(--accent)' }}>
        {dark
          ? <svg viewBox="0 0 24 24" className="size-[18px] transition-transform duration-500 group-hover:-rotate-12" fill="currentColor"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" /></svg>
          : <svg viewBox="0 0 24 24" className="size-[18px] transition-transform duration-500 group-hover:rotate-90" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>}
      </span>
    </button>
  )
}
