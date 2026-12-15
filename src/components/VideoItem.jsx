import './VideoItem.css'

export default function VideoItem({ onVideoSelect, video }) {
    const { title, thumbnails } = video.snippet
    const image = thumbnails?.medium?.url || thumbnails?.default?.url
    return (
        <button type="button" onClick={() => onVideoSelect(video)} className="video-item item">
            {image && <img className="ui image" alt="" src={image} />}
            <span className="content"><span className="header">{title}</span></span>
        </button>
    )
}
