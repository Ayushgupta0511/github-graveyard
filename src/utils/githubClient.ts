import type { Repo } from '../types'

export type GhErrorKind = 'not_found' | 'rate_limit' | 'network'

export class GhError extends Error {
  kind: GhErrorKind
  constructor(kind: GhErrorKind, message?: string) {
    super(message ?? kind)
    this.name = 'GhError'
    this.kind = kind
  }
}

const USERNAME_RE = /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i

export function normalizeUsername(raw: string): string {
  return raw.trim().replace(/^@/, '')
}

export function isValidUsername(name: string): boolean {
  return USERNAME_RE.test(name)
}

export function reposUrl(username: string): string {
  return `https://api.github.com/users/${encodeURIComponent(username)}/repos?per_page=100&sort=pushed&type=owner`
}

/** Fetch up to 100 public repos for a user. Throws GhError. */
export async function fetchRepos(
  username: string,
  fetchImpl: typeof fetch = fetch,
  token: string | undefined = import.meta.env.VITE_GITHUB_TOKEN,
): Promise<Repo[]> {
  if (!isValidUsername(username)) throw new GhError('not_found')

  const headers: Record<string, string> = { Accept: 'application/vnd.github+json' }
  if (token) headers.Authorization = `Bearer ${token}`

  let res: Response
  try {
    res = await fetchImpl(reposUrl(username), { headers })
  } catch {
    throw new GhError('network')
  }

  if (res.status === 404) throw new GhError('not_found')
  if (res.status === 429) throw new GhError('rate_limit')
  if (res.status === 403) {
    const remaining = res.headers.get('x-ratelimit-remaining')
    if (remaining === '0' || res.headers.has('retry-after')) throw new GhError('rate_limit')
    throw new GhError('network', 'Forbidden')
  }
  if (!res.ok) throw new GhError('network', `HTTP ${res.status}`)

  try {
    const data: unknown = await res.json()
    if (!Array.isArray(data)) throw new Error('bad shape')
    return data as Repo[]
  } catch {
    throw new GhError('network', 'Bad response')
  }
}
