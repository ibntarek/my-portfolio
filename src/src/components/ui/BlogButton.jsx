import { Link } from 'react-router-dom'
import { BookOpenText } from 'lucide-react'

// Shortcut to the blog, shown next to the other header buttons on Home only.
// Same height, glass and hover as its neighbours; icon only on phones, icon + word from tablet width up.
export default function BlogButton({ label }) {
  return (
    <Link to="/blog" aria-label={label} className="ctl blogbtn group h-10 w-10 rounded-full text-sm font-semibold sm:h-11 sm:w-11 md:w-auto md:gap-2 md:px-4">
      <BookOpenText className="size-[18px] text-primary transition-transform duration-300 group-active:scale-90 md:group-hover:-rotate-6" aria-hidden />
      <span className="hidden md:inline">{label}</span>
      <i className="blogbtn__dot" aria-hidden />
    </Link>
  )
}
