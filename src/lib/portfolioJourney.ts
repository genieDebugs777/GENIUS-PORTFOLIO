import { useEffect, useState } from 'react'
import { supabase } from './supabase'

export type PublicationStatus = 'draft' | 'published' | 'archived'
export interface DbJourneyMilestone {
  id: string
  year_label: string
  chapter_number: number
  title: string
  subtitle: string
  narrative: string
  highlights: string[]
  image_url: string | null
  image_alt: string
  display_order: number
  status: PublicationStatus
  created_at: string
  updated_at: string
}

// Only published rows leave Supabase. The database RLS policy also enforces this.
export function usePublicJourney() {
  const [rows, setRows] = useState<DbJourneyMilestone[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  useEffect(() => {
    let active = true
    void supabase.from('journey_milestones').select('*')
      .eq('status', 'published')
      .order('display_order', { ascending: true })
      .order('chapter_number', { ascending: true })
      .then(({ data, error: dbError }) => {
        if (!active) return
        if (dbError) { setError('My journey is temporarily unavailable.'); setRows([]) }
        else { setRows((data ?? []) as DbJourneyMilestone[]); setError('') }
        setLoading(false)
      })
    return () => { active = false }
  }, [])
  return { milestones: rows, loading, error }
}
