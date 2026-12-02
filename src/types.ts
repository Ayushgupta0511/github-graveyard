export interface Repo {
  id: number
  name: string
  full_name: string
  html_url: string
  description: string | null
  language: string | null
  stargazers_count: number
  forks_count: number
  fork: boolean
  archived: boolean
  created_at: string
  pushed_at: string | null
}

export type TombstoneShape = 'rounded' | 'cross' | 'obelisk' | 'broken'

export const THRESHOLDS = [30, 90, 180, 365] as const
export type Threshold = (typeof THRESHOLDS)[number]
