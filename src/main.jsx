import { createRoot } from 'react-dom/client'
import App from './components/App'

createRoot(document.getElementById('root')).render(
    import.meta.env.VITE_YOUTUBE_API?.trim()
        ? <App />
        : <p role="alert">Set VITE_YOUTUBE_API in .env.local and restart Vite to enable search.</p>
)
