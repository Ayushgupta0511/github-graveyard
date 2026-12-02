import { fireEvent, render, screen, within, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'
import GraveyardPage from './GraveyardPage'
import Tombstone, { nameSizeClass } from './Tombstone'
import GraveModal from './GraveModal'
import { layoutGraves } from '../../utils/layout'
import { layerOffset, layerWidth } from '../../utils/parallax'
import { daysAgoIso, makeRepo } from '../../test/fixtures'

const now = Date.now()
const repos = [
  makeRepo({ id: 1, name: 'alpha', language: 'Go', pushed_at: daysAgoIso(40, now), stargazers_count: 0 }),
  makeRepo({ id: 2, name: 'bravo', language: 'Python', pushed_at: daysAgoIso(200, now) }),
  makeRepo({ id: 3, name: 'charlie', language: 'Python', pushed_at: daysAgoIso(800, now), description: null }),
  makeRepo({ id: 4, name: 'forky', fork: true, pushed_at: daysAgoIso(500, now) }),
]

describe('layout and parallax math', () => {
  it('scene width scales with the grave count', () => {
    const small = layoutGraves(2).width
    const large = layoutGraves(40).width
    expect(large).toBeGreaterThan(small)
    expect(layoutGraves(40).positions).toHaveLength(40)
  })
  it('is stable for a given count and alternates rows', () => {
    expect(layoutGraves(10)).toEqual(layoutGraves(10))
    expect(layoutGraves(4).positions.map((p) => p.row)).toEqual([0, 1, 0, 1])
  })
  it('far layers move less than near layers', () => {
    expect(layerOffset(1000, 0.12, 0, 0)).toBe(-120)
    expect(layerOffset(1000, 1, 0, 0)).toBe(-1000)
    expect(layerOffset(1000, 1.35, 0, 0)).toBeLessThan(-1000)
    expect(layerOffset(0, 0.5, 0.5, 20)).toBe(10)
  })
  it('layers always cover the viewport at the end of the scroll', () => {
    const vw = 1000
    const world = 5000
    for (const f of [0.12, 0.5, 1, 1.35]) {
      const covers = layerWidth(vw, world, f, 80) + layerOffset(world - vw, f, 0, 0)
      expect(covers).toBeGreaterThanOrEqual(vw)
    }
  })
})

describe('Tombstone', () => {
  it('renders the same shape for the same repo every time', () => {
    const repo = makeRepo({ name: 'stable-name' })
    const shapeOf = () => {
      const { container, unmount } = render(<Tombstone repo={repo} onOpen={() => {}} />)
      const s = container.querySelector('.tomb')!.getAttribute('data-shape')
      unmount()
      return s
    }
    expect(shapeOf()).toBe(shapeOf())
  })

  it('shows born, died, rested, language, stars and an epitaph', () => {
    render(<Tombstone repo={makeRepo({ name: 'x', pushed_at: daysAgoIso(800, now), stargazers_count: 7 })} onOpen={() => {}} />)
    expect(screen.getByText(/Rested 2 years/)).toBeInTheDocument()
    expect(screen.getByText(/Born/)).toBeInTheDocument()
    expect(screen.getByText(/Died/)).toBeInTheDocument()
    expect(screen.getByText(/TypeScript/)).toBeInTheDocument()
    expect(screen.getByText(/“.+”/)).toBeInTheDocument()
  })

  it('handles a missing language and description safely', () => {
    render(<Tombstone repo={makeRepo({ language: null, description: null })} onOpen={() => {}} />)
    expect(screen.getByText(/Unknown tongue/)).toBeInTheDocument()
  })

  it('is a button with an accessible name and opens on click', async () => {
    const onOpen = vi.fn()
    const repo = makeRepo({ name: 'ghostly' })
    render(<Tombstone repo={repo} onOpen={onOpen} />)
    const btn = screen.getByRole('button', { name: /ghostly/ })
    await userEvent.click(btn)
    expect(onOpen).toHaveBeenCalledWith(repo, btn)
  })

  it('shrinks long names', () => {
    expect(nameSizeClass('abc')).toBe('tomb__name--xl')
    expect(nameSizeClass('a-very-long-repository-name-here')).toBe('tomb__name--s')
  })
})

describe('GraveyardPage', () => {
  it('buries only dead, non-fork repos by default and shows stats', () => {
    render(<GraveyardPage username="dev" repos={repos} onBack={() => {}} />)
    expect(screen.getByText('2 projects buried')).toBeInTheDocument()
    expect(screen.getByText(/charlie \(2 years ago\)/)).toBeInTheDocument()
    expect(screen.getByText('Python')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /^alpha/ })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /^forky/ })).not.toBeInTheDocument()
  })

  it('re-filters live with the slider and fork toggle, with no network call', async () => {
    const f = vi.fn()
    vi.stubGlobal('fetch', f)
    render(<GraveyardPage username="dev" repos={repos} onBack={() => {}} />)
    await userEvent.click(screen.getByLabelText(/include forks/i))
    expect(screen.getByText('3 projects buried')).toBeInTheDocument()

    const slider = screen.getByLabelText(/dead after/i)
    fireEvent.change(slider, { target: { value: '0' } }) // 30 days
    expect(screen.getByText('4 projects buried')).toBeInTheDocument()
    fireEvent.change(slider, { target: { value: '3' } }) // 365 days: bravo (200d) and alpha are alive
    expect(screen.getByText('2 projects buried')).toBeInTheDocument() // charlie + forky
    expect(f).not.toHaveBeenCalled()
    vi.unstubAllGlobals()
  })

  it('shows a bare-ground message when the filter removes everything', () => {
    const onlyRecent = [makeRepo({ id: 9, name: 'recent', pushed_at: daysAgoIso(100, now) })]
    render(<GraveyardPage username="dev" repos={onlyRecent} onBack={() => {}} />)
    expect(screen.getByText('1 project buried')).toBeInTheDocument()
    fireEvent.change(screen.getByLabelText(/dead after/i), { target: { value: '2' } }) // 180 days
    expect(screen.getByRole('status')).toHaveTextContent(/bare/i)
    expect(screen.getByText('0 projects buried')).toBeInTheDocument()
  })

  it('opens the modal, traps focus, closes with Escape and restores focus', async () => {
    render(<GraveyardPage username="dev" repos={repos} onBack={() => {}} />)
    const tomb = screen.getByRole('button', { name: /^bravo/ })
    tomb.focus()
    await userEvent.keyboard('{Enter}')
    const dialog = await screen.findByRole('dialog')
    expect(within(dialog).getByRole('heading', { name: 'bravo' })).toBeInTheDocument()
    const link = within(dialog).getByRole('link', { name: /view on github/i })
    expect(link).toHaveAttribute('href', 'https://github.com/someone/bravo')
    expect(link).toHaveAttribute('target', '_blank')
    expect(link.getAttribute('rel')).toContain('noopener')
    expect(within(dialog).getByRole('button', { name: 'Close' })).toHaveFocus()

    await userEvent.tab()
    expect(link).toHaveFocus()
    await userEvent.tab()
    expect(within(dialog).getByRole('button', { name: 'Close' })).toHaveFocus() // wrapped

    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    await waitFor(() => expect(tomb).toHaveFocus())
  })

  it('closes on backdrop click', async () => {
    const onClose = vi.fn()
    const { container } = render(<GraveModal repo={makeRepo()} onClose={onClose} />)
    await userEvent.click(container.querySelector('.modal-backdrop')!)
    expect(onClose).toHaveBeenCalled()
  })
})
