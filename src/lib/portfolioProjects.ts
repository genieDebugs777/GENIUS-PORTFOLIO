import { useEffect, useState } from 'react'
import { supabase } from './supabase'
import type { Project, ProjectType, ProjectStatus } from '../data/projects'

export interface DbProject {
  id: string; slug: string; title: string; summary: string; description: string;
  project_type: string; role: string; year: number | null; technologies: string[];
  cover_image: string | null; repository_url: string | null; live_url: string | null;
  featured: boolean; display_order: number; featured_order: number | null;
  category: string; discipline: string; origin: string; collaborative: boolean;
  lifecycle_status: string; status: 'draft' | 'published' | 'archived';
  updated_at: string;
}
const types: ProjectType[] = ['application','security','infrastructure','database','research']
const states: ProjectStatus[] = ['prototype','completed','research']

export function toPublicProject(row: DbProject, index: number): Project {
  const type = types.includes(row.discipline as ProjectType) ? row.discipline as ProjectType : 'application'
  const output: Project & { dbId: string } = {
    id: index + 1, dbId: row.id, slug: row.slug, title: row.title,
    category: row.category || 'Software Engineering',
    description: row.summary || row.description || '',
    technologies: row.technologies || [], image: row.cover_image || undefined,
    featured: row.featured, featuredOrder: row.featured_order ?? row.display_order,
    year: row.year ?? new Date().getFullYear(), type,
    status: states.includes(row.lifecycle_status as ProjectStatus) ? row.lifecycle_status as ProjectStatus : 'prototype',
    origin: row.origin === 'personal' ? 'personal' : 'academic',
    collaborative: row.collaborative,
    githubUrl: row.repository_url || undefined, liveUrl: row.live_url || undefined,
  }
  return output
}

// Database is authoritative: never show stale local project records if the API fails.
export function usePublicProjects() {
  const [rows, setRows] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  useEffect(() => {
    let mounted = true
    async function load() {
      const { data, error: dbError } = await supabase.from('projects').select('*').eq('status','published')
        .order('display_order', { ascending: true })
      if (!mounted) return
      if (dbError) { setError('Project information is temporarily unavailable. Please try again later.'); setRows([]) }
      else { setError(''); setRows((data as DbProject[] || []).map(toPublicProject)) }
      setLoading(false)
    }
    void load()
    return () => { mounted = false }
  }, [])
  return { projects: rows, loading, error }
}
