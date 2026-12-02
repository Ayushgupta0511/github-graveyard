import { act, render, screen } from '@testing-library/react'
import { vi } from 'vitest'
import Lantern from '../components/atmosphere/Lantern'
import { easeToward } from './useLantern'

function mockMedia(matching: string[]) {
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches: matching.includes(query),
    media: query,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  })) as unknown as typeof window.matchMedia
}

describe('easeToward', () => {
  it('moves part of the way and snaps when close', () => {
    expect(easeToward(0, 100, 0.5)).toBe(50)
    expect(easeToward(99.8, 100)).toBe(100)
  })
})

describe('Lantern', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('follows the pointer without easing under reduced motion', () => {
    mockMedia(['(prefers-reduced-motion: reduce)'])
    vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => {
      cb(0)
      return 1
    })
    render(<Lantern />)
    const el = screen.getByTestId('lantern')
    expect(el).toHaveClass('lantern--soft')
    act(() => {
      window.dispatchEvent(new PointerEvent('pointermove', { clientX: 120, clientY: 80 }))
    })
    expect(el.style.getPropertyValue('--lx')).toBe('120px')
    expect(el.style.getPropertyValue('--ly')).toBe('80px')
  })

  it('eases toward the pointer on fine pointers', () => {
    mockMedia([])
    const queue: FrameRequestCallback[] = []
    vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => queue.push(cb))
    vi.stubGlobal('cancelAnimationFrame', () => {})
    render(<Lantern />)
    const el = screen.getByTestId('lantern')
    expect(el).toHaveClass('lantern--follow')
    act(() => {
      window.dispatchEvent(new PointerEvent('pointermove', { clientX: 1000, clientY: 700 }))
      queue.shift()!(0)
    })
    const lx = parseFloat(el.style.getPropertyValue('--lx'))
    expect(lx).toBeGreaterThan(window.innerWidth * 0.5)
    expect(lx).toBeLessThan(1000)
  })

  it('uses the ambient glow and tap highlight on touch devices', () => {
    mockMedia(['(pointer: coarse)'])
    render(<Lantern />)
    const el = screen.getByTestId('lantern')
    expect(el).toHaveClass('lantern--ambient')
    act(() => {
      window.dispatchEvent(new PointerEvent('pointerdown', { clientX: 30, clientY: 40 }))
    })
    expect(el).toHaveClass('lantern--tap')
    expect(el.style.getPropertyValue('--lx')).toBe('30px')
    // pointermove must not move the light on touch
    act(() => {
      window.dispatchEvent(new PointerEvent('pointermove', { clientX: 500, clientY: 500 }))
    })
    expect(el.style.getPropertyValue('--lx')).toBe('30px')
  })
})
