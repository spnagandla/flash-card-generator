import { useEffect } from 'react'
import type { Dispatch, SetStateAction } from 'react'
import type { JobStatus, JobStatusResponse, ToastMessage } from './types'

const STATUS_RETRY_DELAY = 10_000

// Manage long polling while App owns the shared state.
export default function useJobPolling(
    jobId: string | null,
    setJobStatus: Dispatch<SetStateAction<JobStatusResponse | null>>,
    setToast: Dispatch<SetStateAction<ToastMessage | null>>,
) {
    // A jobId means the backend accepted the file. Long-poll until that job finishes.
    useEffect(() => {
        if (jobId === null) {
            return
        }

        const abortController = new AbortController()
        let timeoutId: number | undefined
        let hasShownStatusError = false
        let lastKnownStatus: JobStatus | null = null

        async function checkJobStatus() {
            try {
                const statusQuery = lastKnownStatus === null
                    ? ''
                    : `?knownStatus=${encodeURIComponent(lastKnownStatus)}`
                const response = await fetch(
                    `/api/flashcards/status/${jobId}/wait${statusQuery}`,
                    { signal: abortController.signal },
                )

                if (response.status === 204) {
                    checkJobStatus()
                    return
                }

                if (!response.ok) {
                    throw new Error(`Status request failed with status ${response.status}`)
                }

                const statusResponse: JobStatusResponse = await response.json()
                setJobStatus(statusResponse)
                lastKnownStatus = statusResponse.status
                hasShownStatusError = false

                const isFinished =
                    statusResponse.status === 'COMPLETED' ||
                    statusResponse.status === 'FAILED'

                if (!isFinished) {
                    checkJobStatus()
                }
            } catch (error) {
                if (error instanceof DOMException && error.name === 'AbortError') {
                    return
                }

                console.error('Failed to check job status:', error)

                if (!hasShownStatusError) {
                    setToast({
                        type: 'error',
                        title: 'Status check failed',
                        message: 'Retrying the generation status automatically.',
                    })
                    hasShownStatusError = true
                }

                timeoutId = window.setTimeout(checkJobStatus, STATUS_RETRY_DELAY)
            }
        }

        checkJobStatus()

        return () => {
            abortController.abort()

            if (timeoutId !== undefined) {
                window.clearTimeout(timeoutId)
            }
        }
    }, [jobId, setJobStatus, setToast])
}
