import '../styles/public.css'

import { SiteContentProvider } from '../lib/siteContent'
import Hero from '../components/home/Hero'
import About from '../components/home/About'
import LearningCycle from '../components/home/LearningCycle'
import SelectedWork from '../components/home/SelectedWork'
import Journey from '../components/home/Journey'
import Contact from '../components/home/Contact'

export default function HomePage() {
    return (
        <SiteContentProvider><main>
            <Hero />
            <About />
            <LearningCycle />
            <SelectedWork />
            <Journey />
            <Contact />
        </main></SiteContentProvider>
    )
}
