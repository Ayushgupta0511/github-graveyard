import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'
import App from './App'
import StatusScreen from './components/ui/StatusScreen'
import { statusMessage } from './utils/messages'
import { daysAgoIso, makeRepo } from './test/fixtures'

function jsonRes(status: number, body: unknown = [], headers: Record<string, string> = {}) {
  return new Response(JSON.stringify(body), { status, headers })
}

function reduceMotion() {
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches: query.includes('reduce'),
    media: query,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  })) as unknown as typeof window.matchMedia
}

describe('status messages', () => {
  it('uses the themed copy from the brief', () => {
    expect(statusMessage('not_found', 'x').title).toBe('No grave by that name...')
    expect(statusMessage('rate_limit', 'x').title).toBe('The spirits are tired. Come back later.')
    expect(statusMessage('empty', 'x').title).toBe('Your graveyard is empty... suspiciously alive.')
    expect(statusMessage('network', 'x').title.length).toBeGreaterThan(5)
  })

  it('StatusScreen offers a way back', async () => {
    const back = vi.fn()
    render(<StatusScreen kind="not_found" username="nobody" onBack={back} />)
    await userEvent.click(screen.getByRole('button', { name: /try another name/i }))
    expect(back).toHaveBeenCalled()
  })
})

describe('App flow', () => {
  beforeEach(reduceMotion)
  afterEach(() => vi.unstubAllGlobals())

  async function search(name: string) {
    await userEvent.type(screen.getByLabelText(/github username/i), `${name}{enter}`)
  }

  it('shows the not-found message for a missing user, then returns to the landing', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonRes(404, {})))
    render(<App />)
    await search('nobody')
    expect(await screen.findByText('No grave by that name...')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: /try another name/i }))
    expect(await screen.findByLabelText(/github username/i)).toBeInTheDocument()
  })

  it('shows the rate limit message', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonRes(403, {}, { 'x-ratelimit-remaining': '0' })))
    render(<App />)
    await search('someone')
    expect(await screen.findByText('The spirits are tired. Come back later.')).toBeInTheDocument()
  })

  it('shows the network error message', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('offline')))
    render(<App />)
    await search('someone')
    expect(await screen.findByText('The ghost lines are down.')).toBeInTheDocument()
  })

  it('shows the empty state when nothing is dead', async () => {
    const fresh = makeRepo({ pushed_at: daysAgoIso(1, Date.now()) })
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonRes(200, [fresh])))
    render(<App />)
    await search('alive')
    expect(await screen.findByText(/suspiciously alive/)).toBeInTheDocument()
  })

  it('digs through to the graveyard', async () => {
    const dead = makeRepo({ name: 'forgotten', pushed_at: daysAgoIso(400, Date.now()) })
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonRes(200, [dead])))
    render(<App />)
    await search('dev')
    await waitFor(() => expect(screen.getByText(/forgotten/)).toBeInTheDocument())
  })
})
