import { useEffect, useRef } from 'react'

export default function SearchBar({ onFormSubmit }) {
    const timer = useRef(null)
    useEffect(() => () => clearTimeout(timer.current), [])

    function handleChange(event) {
        clearTimeout(timer.current)
        const term = event.target.value.trim()
        if (term) timer.current = setTimeout(() => onFormSubmit(term), 1000)
    }

    function handleSubmit(event) {
        event.preventDefault()
        clearTimeout(timer.current)
        onFormSubmit(event.currentTarget.elements.query.value)
    }

    return (
        <div className="search-bar ui segment">
            <form onSubmit={handleSubmit} className="ui form">
                <div className="field">
                    <label htmlFor="video-search">Video Search</label>
                    <input id="video-search" name="query" type="text" onChange={handleChange} />
                </div>
            </form>
        </div>
    )
}
