import axios from 'axios'

const KEY = import.meta.env.VITE_YOUTUBE_API?.trim()

export default axios.create({
    baseURL: 'https://www.googleapis.com/youtube/v3',
    timeout: 15000,
    params: {
        part: 'snippet',
        maxResults: '5',
        key: KEY
    }
})
