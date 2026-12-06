import Hero from '../components/sections/Hero'
import About from '../components/sections/About'
import Expertise from '../components/sections/Expertise'
import Work from '../components/sections/Work'
import Contact from '../components/sections/Contact'
// Home stays mounted (hidden) while the blog is open, so only the visible page may own id="main" (the skip link points to it)
export default ({ active = true }) => <main id={active ? 'main' : undefined} tabIndex={-1}><Hero /><About /><Expertise /><Work /><Contact /></main>
