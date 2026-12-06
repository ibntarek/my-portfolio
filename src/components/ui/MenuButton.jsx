export default function MenuButton({ open, onClick, label }) {
  return (
    <button onClick={onClick} aria-expanded={open} aria-label={label} className="ctl relative size-10 rounded-full sm:size-12 md:size-14">
      <span className="menu-bar menu-bar--a" style={{ top: open ? 'calc(50% - 1px)' : 'calc(50% - 6px)', transform: open ? 'rotate(45deg)' : 'none' }} />
      <span className="menu-bar menu-bar--b" style={{ top: open ? 'calc(50% - 1px)' : 'calc(50% + 4px)', transform: open ? 'rotate(-45deg)' : 'none', width: open ? 22 : undefined }} />
    </button>
  )
}
