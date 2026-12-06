export function flashcardPath(jobId: string) {
    return `/flashcards/${encodeURIComponent(jobId)}`
}

export function jobIdFromPath(pathname: string): string | null {
    const match = /^\/flashcards\/([^/]+)\/?$/.exec(pathname)
    if (!match) return null
    try {
        return decodeURIComponent(match[1])
    } catch {
        return null
    }
}

// pushState changes the address without reloading React.
export function navigate(pathname: string) {
    if (window.location.pathname === pathname) return
    window.history.pushState(null, '', pathname)
    window.dispatchEvent(new Event('popstate'))
    window.scrollTo(0, 0)
}
