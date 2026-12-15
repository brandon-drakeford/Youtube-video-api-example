import { afterEach, expect, test, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import youtube from '../apis/youtube'
import App from './App'

afterEach(() => {
    cleanup()
    vi.restoreAllMocks()
})

function results(...titles) {
    return {
        data: {
            items: titles.map(title => ({
                id: { videoId: title },
                snippet: { title, thumbnails: { medium: { url: '/thumbnail.jpg' } } },
            })),
        },
    }
}

test('loads the default search and lets the viewer select another video', async () => {
    const get = vi.spyOn(youtube, 'get').mockResolvedValue(results('Tower', 'Bridge'))
    render(<App />)

    expect((await screen.findByTitle('Tower')).src).toBe('https://www.youtube.com/embed/Tower')
    expect(get).toHaveBeenCalledWith('/search', expect.objectContaining({
        params: expect.objectContaining({ q: 'buildings' }),
    }))
    fireEvent.click(screen.getByAltText('Bridge'))
    expect(screen.getByTitle('Bridge').src).toBe('https://www.youtube.com/embed/Bridge')
})

test('submitting a new search replaces the selected video', async () => {
    vi.spyOn(youtube, 'get')
        .mockResolvedValueOnce(results('Tower'))
        .mockResolvedValue(results('Forest'))
    render(<App />)
    await screen.findByTitle('Tower')

    const input = screen.getByRole('textbox')
    fireEvent.change(input, { target: { value: 'trees' } })
    fireEvent.submit(input.form)
    expect((await screen.findByTitle('Forest')).src).toBe('https://www.youtube.com/embed/Forest')
    expect(screen.queryByTitle('Tower')).toBeNull()
})
