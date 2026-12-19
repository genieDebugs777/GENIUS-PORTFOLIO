/* eslint-disable react-refresh/only-export-components -- Site profile types, defaults, parser and provider must remain co-located to preserve the existing CMS API. This affects development hot refresh only. */
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { supabase } from './supabase'

export interface AboutChapter { title: string; subtitle: string; text: string }
export interface SiteProfile {
  name: string; title: string; heroLine1: string; heroLine2: string; heroIntro: string;
  aboutIntro: string; aboutChapters: AboutChapter[];
  contactHeading: string; contactIntro: string; availability: string;
  email: string; githubUrl: string; linkedinUrl: string; location: string;
  cvUrl: string;
}
export const SITE_CONTENT_KEY = 'portfolio.public'
export const defaultProfile: SiteProfile = {
  name: 'Genius Kekana', title: 'Software Engineer',
  heroLine1: 'More than\na name.', heroLine2: 'A purpose\nto fulfil.',
  heroIntro: 'I build software, solve problems and turn ideas into meaningful digital experiences.',
  aboutIntro: 'The experiences that shape my perspective, the principles that guide me, and the mindset I bring to engineering.',
  aboutChapters: [
    { title:'My Roots', subtitle:'Where I come from', text:'My journey has been shaped by experiences that taught me to value responsibility, perseverance and education. Those foundations continue to influence how I approach challenges, opportunities and personal growth.' },
    { title:'My Values', subtitle:'What keeps me grounded', text:'I believe in approaching what I do with intention, integrity and a willingness to grow. Whether I am learning something new or contributing to a team, I aim to leave things better than I found them.' },
    { title:'What I Bring', subtitle:'The person behind the engineer', text:'I approach problems with curiosity and persistence, balancing independent thinking with collaboration. I enjoy understanding how things work, finding practical solutions and learning through the process of building.' },
  ],
  contactHeading:'Good things begin with a conversation.',
  contactIntro:"Opportunities, collaborations, new ideas—I'm always interested in meaningful conversations.",
  availability:'Open to career opportunities, collaborations and project enquiries.',
  email:'geniuskekana11@gmail.com', githubUrl:'https://github.com/genieDebugs777',
  linkedinUrl:'', location:'Pretoria, South Africa', cvUrl:'/cv/Genius_Kekana_CV.pdf',
}
function asText(value: unknown, fallback: string): string {
  return typeof value === 'string' ? value : fallback
}
// Parse untrusted JSONB content defensively, keeping valid defaults for missing fields.
export function normalizeProfile(raw: unknown): SiteProfile {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return structuredClone(defaultProfile)
  const input = raw as Record<string, unknown>
  const data = structuredClone(defaultProfile)
  for (const key of ['name','title','heroLine1','heroLine2','heroIntro','aboutIntro','contactHeading','contactIntro','availability','email','githubUrl','linkedinUrl','location','cvUrl'] as const) {
    data[key] = asText(input[key], data[key])
  }
  if (Array.isArray(input.aboutChapters)) {
    data.aboutChapters = defaultProfile.aboutChapters.map((chapter,index) => {
      const item = input.aboutChapters instanceof Array ? input.aboutChapters[index] : undefined
      if (!item || typeof item !== 'object' || Array.isArray(item)) return chapter
      const row = item as Record<string,unknown>
      return { title:asText(row.title,chapter.title), subtitle:asText(row.subtitle,chapter.subtitle), text:asText(row.text,chapter.text) }
    })
  }
  return data
}
const SiteContentContext = createContext<SiteProfile>(defaultProfile)
export function SiteContentProvider({children}:{children:ReactNode}) {
  const [profile,setProfile] = useState<SiteProfile>(defaultProfile)
  useEffect(() => {
    let active = true
    void supabase.from('site_content').select('content').eq('content_key', SITE_CONTENT_KEY).eq('status','published').maybeSingle()
      .then(({data,error}) => {
        if (!active) return
        if (error) console.warn('GENIUS. Site content could not load. Displaying editorial defaults.')
        else if (data) setProfile(normalizeProfile(data.content))
      })
    return () => {active=false}
  },[])
  return <SiteContentContext.Provider value={profile}>{children}</SiteContentContext.Provider>
}
export function useSiteProfile(): SiteProfile { return useContext(SiteContentContext) }
