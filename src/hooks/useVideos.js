import { useEffect, useState } from 'react'
import youtube from '../apis/youtube'

function playableVideos(items) {
    const seen = new Set()
    return items.filter(item => {
        const id = item?.id?.videoId
        const title = item?.snippet?.title
        if (typeof id !== 'string' || !/^[\w-]{11}$/.test(id) || seen.has(id)) return false
        if (typeof title !== 'string' || !title.trim()) return false
        seen.add(id)
        return true
    })
}

export default function useVideos(defaultTerm) {
    const [request, setRequest] = useState({ term: defaultTerm })
    const [result, setResult] = useState(null)

    useEffect(() => {
        const controller = new AbortController()
        const { signal } = controller

        async function load() {
            try {
                const { data } = await youtube.get('/search', {
                    params: { q: request.term, type: 'video', videoEmbeddable: 'true' },
                    signal,
                })
                if (signal.aborted) return
                const videos = playableVideos(data.items)
                setResult({
                    request,
                    status: videos.length ? 'success' : 'empty',
                    videos,
                    selectedVideo: videos[0],
                })
            } catch (error) {
                if (signal.aborted) return
                const message = error.response?.status === 403
                    ? 'YouTube denied this search. API access or quota may be limited.'
                    : 'Unable to load videos. Check your connection and try again.'
                setResult({ request, status: 'error', message, videos: [] })
            }
        }

        load()
        return () => controller.abort()
    }, [request])

    function search(term) {
        const query = term.trim()
        if (query && query !== request.term) setRequest({ term: query })
    }

    function retry() {
        setRequest({ term: request.term })
    }

    function selectVideo(selectedVideo) {
        setResult(current => ({ ...current, selectedVideo }))
    }

    // A fresh request (including a retry) must never display the previous response.
    const current = result?.request === request ? result : { status: 'loading', videos: [] }
    return { ...current, search, retry, selectVideo }
}
