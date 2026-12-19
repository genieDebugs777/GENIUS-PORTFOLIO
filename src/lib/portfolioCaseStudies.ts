import { useEffect, useState } from 'react'
import { supabase } from './supabase'
import type { CaseStudy, ArchitectureNode } from '../data/caseStudies'

export type StudySection = { type: string; text?: string; items?: unknown[] }
export type DbCaseStudy = {
  id: string; project_id: string; overview: string; problem: string; solution: string;
  responsibilities: string; architecture: string; implementation: string;
  challenges: string; outcomes: string; architecture_image: string | null;
  additional_sections: StudySection[]; updated_at: string
}

function section(row: DbCaseStudy, type: string) {
  return Array.isArray(row.additional_sections)
    ? row.additional_sections.find(s => s && s.type === type)
    : undefined
}
function bulletLines(value: string): string[] {
  return value.split(/\r?\n/).map(line => line.replace(/^\s*[•*-]\s*/, '').trim()).filter(Boolean)
}
function nodeItems(value: unknown): ArchitectureNode[] {
  if (!Array.isArray(value)) return []
  return value.filter((n): n is { name: string; detail: string } =>
    !!n && typeof n === 'object' && 'name' in n && typeof n.name === 'string' && 'detail' in n && typeof n.detail === 'string')
    .map(n => ({ name: n.name, detail: n.detail }))
}

export function toPublicCaseStudy(row: DbCaseStudy, slug: string): CaseStudy {
  const nodes = nodeItems(section(row, 'architecture_nodes')?.items)
  const features = section(row, 'features')?.items
  return {
    slug,
    tagline: section(row, 'tagline')?.text || '',
    role: row.responsibilities || '',
    overview: row.overview || '', problem: row.problem || '', solution: row.solution || '',
    architecture: nodes.length ? nodes : bulletLines(row.architecture).map(line => {
      const pos = line.indexOf(':')
      return pos < 0 ? { name: line, detail: '' } : { name: line.slice(0, pos).trim(), detail: line.slice(pos + 1).trim() }
    }),
    architectureNote: section(row, 'architecture_note')?.text || '',
    features: Array.isArray(features) ? features.filter((x): x is string => typeof x === 'string') : bulletLines(row.implementation),
    challenges: bulletLines(row.challenges), outcomes: bulletLines(row.outcomes),
  }
}

export function usePublicCaseStudy(projectId: string | undefined, slug: string | undefined) {
  const [result, setResult] = useState<{ key: string; study: CaseStudy | null; error: string } | null>(null)
  const key = `${projectId || ''}:${slug || ''}`
  useEffect(() => {
    if (!projectId || !slug) return
    let active = true
    void supabase.from('case_studies').select('*').eq('project_id', projectId).maybeSingle()
      .then(({data, error: dbError}) => {
        if (!active) return
        if (dbError) setResult({ key, study: null, error: 'Case study is temporarily unavailable.' })
        else setResult({ key, study: data ? toPublicCaseStudy(data as DbCaseStudy, slug) : null, error: '' })
      })
    return () => { active = false }
  }, [projectId, slug, key])
  return { study: result?.key === key ? result.study : null, loading: Boolean(projectId && slug) && result?.key !== key, error: result?.key === key ? result.error : '' }
}
