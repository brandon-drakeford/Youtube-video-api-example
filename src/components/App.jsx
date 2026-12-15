import SearchBar from './SearchBar'
import VideoList from './VideoList'
import VideoDetail from './VideoDetail'
import Header from './Header'
import Footer from './Footer'
import useVideos from '../hooks/useVideos'

export default function App() {
    const { videos, selectedVideo, status, message, search, retry, selectVideo } = useVideos('buildings')

    return (
        <div>
            <Header />
            <main className="ui container" style={{ marginTop: '20px', paddingBottom: '90px' }}>
                <SearchBar onFormSubmit={search} />
                {status === 'loading' && <p role="status">Loading videos…</p>}
                {status === 'empty' && <p role="status">No playable videos found. Try a different search.</p>}
                {status === 'error' && (
                    <div className="ui negative message" role="alert">
                        <p>{message}</p>
                        <button type="button" className="ui button" onClick={retry}>Retry</button>
                    </div>
                )}
                {status === 'success' && (
                    <div className="ui stackable grid">
                        <div className="eleven wide column">
                            <VideoDetail video={selectedVideo} />
                        </div>
                        <div className="five wide column">
                            <VideoList onVideoSelect={selectVideo} videos={videos} />
                        </div>
                    </div>
                )}
            </main>
            <Footer />
        </div>
    )
}
