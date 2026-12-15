import { afterEach, expect, test, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import youtube from '../apis/youtube'
import App from './App'

afterEach(() => {
    cleanup()
    vi.useRealTimers()
    vi.restoreAllMocks()
})

function results(...titles) {
    return {
        data: {
            items: titles.map(title => ({
                id: { videoId: title.padEnd(11, '_') },
                snippet: { title, thumbnails: { medium: { url: '/thumbnail.jpg' } } },
            })),
        },
    }
}

function submit(value) {
    const input = screen.getByRole('textbox', { name: 'Video Search' })
    fireEvent.change(input, { target: { value } })
    fireEvent.submit(input.form)
}

test('requests embeddable videos and supports selection by keyboard', async () => {
    const user = userEvent.setup()
    const get = vi.spyOn(youtube, 'get').mockResolvedValue(results('Tower', 'Bridge'))
    render(<App />)

    expect((await screen.findByTitle('Tower')).src).toBe('https://www.youtube.com/embed/Tower______')
    expect(get).toHaveBeenCalledWith('/search', expect.objectContaining({
        params: { q: 'buildings', type: 'video', videoEmbeddable: 'true' },
    }))
    screen.getByLabelText('Video Search').focus()
    await user.tab()
    await user.tab()
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Bridge' }))
    await user.keyboard('{Enter}')
    expect(screen.getByTitle('Bridge').src).toBe('https://www.youtube.com/embed/Bridge_____')
})

test('submitting a new search replaces the selected video', async () => {
    vi.spyOn(youtube, 'get')
        .mockResolvedValueOnce(results('Tower'))
        .mockResolvedValue(results('Forest'))
    render(<App />)
    await screen.findByTitle('Tower')
    submit('trees')
    expect((await screen.findByTitle('Forest')).src).toBe('https://www.youtube.com/embed/Forest_____')
    expect(screen.queryByTitle('Tower')).toBeNull()
})

test('skips channels, playlists, invalid IDs and duplicates, allowing missing thumbnails', async () => {
    const { data } = results('Tower', 'Tower')
    delete data.items[0].snippet.thumbnails
    data.items.unshift(null, { id: { channelId: 'abc' } }, { id: { playlistId: 'xyz' } },
        { id: { videoId: '../bad' }, snippet: { title: 'bad' } })
    vi.spyOn(youtube, 'get').mockResolvedValue({ data })
    render(<App />)
    await screen.findByTitle('Tower')
    expect(screen.getAllByRole('button')).toHaveLength(1)
})

test('empty results finish loading and a new search recovers', async () => {
    vi.spyOn(youtube, 'get').mockResolvedValueOnce(results()).mockResolvedValue(results('River'))
    render(<App />)
    expect(screen.getByRole('status').textContent).toMatch(/Loading/)
    await screen.findByText(/No playable videos/)
    submit('water')
    await screen.findByTitle('River')
    expect(screen.queryByRole('status')).toBeNull()
})

test.each([
    [new Error('offline'), /connection/],
    [{ response: { status: 403 } }, /quota/],
])('retry repeats the failed query and recovers (%s)', async (error, message) => {
    const get = vi.spyOn(youtube, 'get').mockResolvedValueOnce(results('Tower'))
        .mockRejectedValueOnce(error).mockResolvedValue(results('Forest'))
    render(<App />)
    await screen.findByTitle('Tower')
    submit('trees')
    expect((await screen.findByRole('alert')).textContent).toMatch(message)
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }))
    await screen.findByTitle('Forest')
    expect(get.mock.calls.map(([, config]) => config.params.q)).toEqual(['buildings', 'trees', 'trees'])
})

test('ignores blanks, debounces typing and cancels the pending search on submit', () => {
    vi.useFakeTimers()
    const get = vi.spyOn(youtube, 'get').mockReturnValue(new Promise(() => {}))
    render(<App />)
    submit('  ')
    const input = screen.getByLabelText('Video Search')
    fireEvent.change(input, { target: { value: 'r' } })
    fireEvent.change(input, { target: { value: ' river ' } })
    act(() => vi.advanceTimersByTime(1000))
    submit('forest')
    act(() => vi.advanceTimersByTime(1100))
    expect(get.mock.calls.map(([, config]) => config.params.q)).toEqual(['buildings', 'river', 'forest'])
})

test('aborts superseded requests and ignores a late response even if cancellation is ignored', async () => {
    let finish
    const get = vi.spyOn(youtube, 'get')
        .mockReturnValueOnce(new Promise(resolve => { finish = resolve }))
        .mockResolvedValue(results('Forest'))
    const { unmount } = render(<App />)
    submit('trees')
    await screen.findByTitle('Forest')
    expect(get.mock.calls[0][1].signal.aborted).toBe(true)
    await act(async () => finish(results('Tower')))
    expect(screen.queryByTitle('Tower')).toBeNull()
    expect(screen.getByTitle('Forest')).toBeTruthy()
    unmount()
    expect(get.mock.calls[1][1].signal.aborted).toBe(true)
})
