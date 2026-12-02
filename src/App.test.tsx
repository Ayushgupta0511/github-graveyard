import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'
import Landing from './components/landing/Landing'

describe('Landing', () => {
  it('welcomes the visitor and releases crows', () => {
    const { container } = render(<Landing onSubmit={() => {}} />)
    expect(screen.getByText('Welcome to')).toBeInTheDocument()
    expect(container.querySelectorAll('[data-testid="crow"]').length).toBeGreaterThanOrEqual(10)
  })

  it('renders title, tagline, input and button', () => {
    render(<Landing onSubmit={() => {}} />)
    expect(screen.getByRole('heading', { name: 'GitHub Graveyard' })).toBeInTheDocument()
    expect(screen.getByText("Every developer has a graveyard. Let's visit yours.")).toBeInTheDocument()
    expect(screen.getByLabelText(/github username/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /dig up my projects/i })).toBeInTheDocument()
  })

  it('blocks empty submissions with a hint', async () => {
    const onSubmit = vi.fn()
    render(<Landing onSubmit={onSubmit} />)
    await userEvent.click(screen.getByRole('button', { name: /dig up/i }))
    expect(onSubmit).not.toHaveBeenCalled()
    expect(screen.getByRole('alert')).toHaveTextContent('A grave needs a name.')
    expect(screen.getByLabelText(/github username/i)).toHaveAttribute('aria-invalid', 'true')
  })

  it('submits the trimmed username with Enter', async () => {
    const onSubmit = vi.fn()
    render(<Landing onSubmit={onSubmit} />)
    await userEvent.type(screen.getByLabelText(/github username/i), '  octocat {enter}')
    expect(onSubmit).toHaveBeenCalledWith('octocat')
  })

  it('clears the hint when typing', async () => {
    render(<Landing onSubmit={() => {}} />)
    await userEvent.click(screen.getByRole('button', { name: /dig up/i }))
    await userEvent.type(screen.getByLabelText(/github username/i), 'a')
    expect(screen.getByRole('alert')).toHaveTextContent('')
  })
})
