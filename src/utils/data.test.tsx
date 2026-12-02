import { act, renderHook, waitFor } from '@testing-library/react'
import { vi } from 'vitest'
import { GhError, fetchRepos, reposUrl } from './githubClient'
import { CACHE_TTL_MS, readCache, writeCache } from './cache'
import { useGithubRepos } from '../hooks/useGithubRepos'
import { makeRepo } from '../test/fixtures'

function res(status: number, body: unknown = [], headers: Record<string, string> = {}) {
  return new Response(JSON.stringify(body), { status, headers })
}

describe('fetchRepos', () => {
  it('requests the documented URL and returns repos', async () => {
    const f = vi.fn().mockResolvedValue(res(200, [makeRepo()]))
    const repos = await fetchRepos('octocat', f, undefined)
    expect(repos).toHaveLength(1)
    expect(f.mock.calls[0][0]).toBe(reposUrl('octocat'))
    expect(reposUrl('octocat')).toContain('per_page=100&sort=pushed&type=owner')
    expect(f.mock.calls[0][1].headers.Authorization).toBeUndefined()
  })
  it('sends a bearer token when provided', async () => {
    const f = vi.fn().mockResolvedValue(res(200, []))
    await fetchRepos('octocat', f, 'tok')
    expect(f.mock.calls[0][1].headers.Authorization).toBe('Bearer tok')
  })
  it('maps 404 to not_found', async () => {
    const f = vi.fn().mockResolvedValue(res(404, {}))
    await expect(fetchRepos('ghost', f, undefined)).rejects.toMatchObject({ kind: 'not_found' })
  })
  it('maps 403 with no quota to rate_limit', async () => {
    const f = vi.fn().mockResolvedValue(res(403, {}, { 'x-ratelimit-remaining': '0' }))
    await expect(fetchRepos('a', f, undefined)).rejects.toMatchObject({ kind: 'rate_limit' })
  })
  it('maps 429 to rate_limit', async () => {
    const f = vi.fn().mockResolvedValue(res(429, {}))
    await expect(fetchRepos('a', f, undefined)).rejects.toMatchObject({ kind: 'rate_limit' })
  })
  it('maps a rejected fetch to network', async () => {
    const f = vi.fn().mockRejectedValue(new TypeError('offline'))
    await expect(fetchRepos('a', f, undefined)).rejects.toBeInstanceOf(GhError)
    await expect(fetchRepos('a', f, undefined)).rejects.toMatchObject({ kind: 'network' })
  })
  it('rejects invalid usernames without a request', async () => {
    const f = vi.fn()
    await expect(fetchRepos('bad name!', f, undefined)).rejects.toMatchObject({ kind: 'not_found' })
    expect(f).not.toHaveBeenCalled()
  })
})

describe('cache', () => {
  it('round-trips and is case-insensitive', () => {
    writeCache('Octo', [makeRepo()], 1000)
    expect(readCache('octo', 1000 + 5)).toHaveLength(1)
  })
  it('expires after 10 minutes', () => {
    writeCache('octo', [makeRepo()], 1000)
    expect(readCache('octo', 1000 + CACHE_TTL_MS)).not.toBeNull()
    expect(readCache('octo', 1000 + CACHE_TTL_MS + 1)).toBeNull()
  })
  it('survives corrupt JSON and wrong shapes', () => {
    localStorage.setItem('ghg:v1:octo', '{nope')
    expect(readCache('octo')).toBeNull()
    localStorage.setItem('ghg:v1:octo', JSON.stringify({ ts: 'x' }))
    expect(readCache('octo')).toBeNull()
  })
  it('does not throw when storage is unavailable', () => {
    const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('full')
    })
    expect(() => writeCache('octo', [])).not.toThrow()
    spy.mockRestore()
  })
})

describe('useGithubRepos', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('loads, caches, and serves the second call from cache', async () => {
    const f = vi.fn().mockImplementation(() => Promise.resolve(res(200, [makeRepo()])))
    vi.stubGlobal('fetch', f)
    const { result } = renderHook(() => useGithubRepos())

    await act(() => result.current.load('  @Octo '))
    await waitFor(() => expect(result.current.status).toBe('success'))
    expect(result.current.username).toBe('Octo')
    expect(f).toHaveBeenCalledTimes(1)

    await act(() => result.current.load('octo'))
    expect(result.current.status).toBe('success')
    expect(f).toHaveBeenCalledTimes(1)
  })

  it('reports error kinds', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(res(404, {})))
    const { result } = renderHook(() => useGithubRepos())
    await act(() => result.current.load('nobody'))
    expect(result.current.status).toBe('error')
    expect(result.current.error).toBe('not_found')
    act(() => result.current.reset())
    expect(result.current.status).toBe('idle')
  })
})
