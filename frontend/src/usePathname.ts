import { useSyncExternalStore } from 'react'

function subscribe(onChange: () => void) {
    window.addEventListener('popstate', onChange)
    return () => window.removeEventListener('popstate', onChange)
}

function getPathname() {
    return window.location.pathname
}

// Read the initial URL and stay in sync with navigation and browser Back/Forward.
export default function usePathname() {
    return useSyncExternalStore(subscribe, getPathname)
}
