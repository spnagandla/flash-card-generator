import type { JobStatusResponse } from './types'

type JobStatusPanelProps = {
    jobId: string | null
    jobStatus: JobStatusResponse | null
}

export default function JobStatusPanel({
    jobId,
    jobStatus,
}: Readonly<JobStatusPanelProps>) {
    return (
        <>
            {jobId && jobStatus === null && (
                <p className="job-reference" role="status">
                    Waiting for processing to start...
                </p>
            )}

            {jobStatus && (
                <div className="job-status" role="status">
                    <div className="job-status-heading">
                        <strong>{jobStatus.fileName}</strong>
                        <span>{jobStatus.status}</span>
                    </div>

                    {(jobStatus.status === 'PENDING' ||
                        jobStatus.status === 'PROCESSING') && (
                        <>
                            <progress
                                aria-label="Flashcard generation in progress"
                            />
                            <p>
                                {jobStatus.status === 'PENDING'
                                    ? 'Waiting for processing to start...'
                                    : 'Generating your flashcards...'}
                            </p>
                        </>
                    )}

                    {jobStatus.status === 'COMPLETED' && (
                        <p>Your flashcards are ready.</p>
                    )}

                    {jobStatus.status === 'FAILED' && (
                        <p>
                            Generation failed:{' '}
                            {jobStatus.error ?? 'Unknown error'}
                        </p>
                    )}
                </div>
            )}
        </>
    )
}
