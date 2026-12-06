import { useEffect, useState } from 'react'
import type { FlashcardResultResponse } from './types'
import FlashcardPage from './FlashcardPage'

type FlashcardResultProps = {
    jobId: string
    onBack: () => void
}

// App mounts a new instance for each job, keeping result loading separate from practice.
export default function FlashcardResult({ jobId, onBack }: Readonly<FlashcardResultProps>) {
    const [deck, setDeck] = useState<FlashcardResultResponse | null>(null)
    const [error, setError] = useState<string | null>(null)
    const [attempt, setAttempt] = useState(0)

    useEffect(() => {
        const controller = new AbortController()

        async function loadDeck() {
            try {
                const response = await fetch(`/api/flashcards/result/${encodeURIComponent(jobId)}`, {
                    signal: controller.signal,
                })
                if (response.status === 404) throw new Error('This deck could not be found. Check the link or generate a new deck.')
                if (response.status === 409) throw new Error('This deck is not ready yet. Please try again shortly.')
                if (!response.ok) throw new Error('Your deck could not be loaded. Please try again.')
                const result: FlashcardResultResponse = await response.json()
                if (result.jobId !== jobId || !Array.isArray(result.flashcards)) {
                    throw new Error('The server returned an invalid deck.')
                }
                if (!controller.signal.aborted) setDeck(result)
            } catch (failure) {
                if (controller.signal.aborted) return
                console.error('Failed to load flashcards:', failure)
                setError(failure instanceof Error && !(failure instanceof TypeError)
                    ? failure.message
                    : 'Your deck could not be loaded. Please try again.')
            }
        }

        void loadDeck()
        return () => controller.abort()
    }, [jobId, attempt])

    if (deck) return <FlashcardPage deck={deck} onBack={onBack} />

    return (
        <section className="flashcard-page study-loading">
            <h1>{error ? 'Unable to open your deck' : 'Opening your flashcards…'}</h1>
            {error ? (
                <>
                    <p role="alert">{error}</p>
                    <button className="study-button study-button-primary" onClick={() => {
                        setError(null)
                        setAttempt(previous => previous + 1)
                    }}>Try again</button>
                </>
            ) : <p role="status">Generation is complete. Loading your practice session.</p>}
            <button className="study-button" onClick={onBack}>Back to upload</button>
        </section>
    )
}
