import './App.css'
import { useEffect, useState } from 'react'
import type { ChangeEvent, DragEvent } from 'react'
import Toast from './Toast'
import UploadArea from './UploadArea'
import type { UploadResponse, JobStatusResponse, ToastMessage } from './types'
import LandingContent from './LandingContent'
import JobStatusPanel from './JobStatusPanel'
import useJobPolling from './useJobPolling'
import FlashcardResult from './FlashcardResult'
import usePathname from './usePathname'
import { flashcardPath, jobIdFromPath, navigate } from './navigation'

const TOAST_DISPLAY_TIME = 4000
const MAX_FILE_SIZE_BYTES = 25 * 1024 * 1024

function App() {
    const pathname = usePathname()
    const deckJobId = jobIdFromPath(pathname)

    if (deckJobId !== null) {
        return (
            <main className="app app-study">
                <FlashcardResult key={deckJobId} jobId={deckJobId} onBack={() => navigate('/')} />
            </main>
        )
    }

    if (pathname !== '/') {
        return (
            <main className="app">
                <section className="hero">
                    <h1>Page not found</h1>
                    <button className="study-button" onClick={() => navigate('/')}>Back to upload</button>
                </section>
            </main>
        )
    }

    return <UploadPage />
}

function UploadPage() {
    const allowedExtensions = ['pdf', 'doc', 'docx', 'ppt', 'pptx']
    const [showUpload, setShowUpload] = useState(false)

    // App owns the selected file because multiple UI states may depend on it later.
    const [selectedFile, setSelectedFile] = useState<File | null>(null)
    const [isUploading, setIsUploading] = useState(false)
    const [jobId, setJobId] = useState<string | null>(null)
    const [jobStatus, setJobStatus] = useState<JobStatusResponse | null>(null)
    const [toast, setToast] = useState<ToastMessage | null>(null)

    const isJobProcessing =
        jobId !== null &&
        (jobStatus === null ||
            jobStatus.status === 'PENDING' ||
            jobStatus.status === 'PROCESSING')
    const isBusy = isUploading || isJobProcessing

    // Start a timer whenever a notification appears.
    useEffect(() => {
        if (toast === null) {
            return
        }

        const timerId = window.setTimeout(() => {
            setToast(null)
        }, TOAST_DISPLAY_TIME)

        return () => window.clearTimeout(timerId)
    }, [toast])

    useJobPolling(jobId, setJobStatus, setToast)

    useEffect(() => {
        if (jobId !== null && jobStatus?.status === 'COMPLETED') {
            navigate(flashcardPath(jobId))
        }
    }, [jobId, jobStatus?.status])

    function isFileAllowed(file: File) {
        const extension = file.name.split('.').pop()?.toLowerCase()
        return extension !== undefined && allowedExtensions.includes(extension)
    }

    function processFile(file: File | null) {
        setJobId(null)
        setJobStatus(null)

        if (file === null) {
            setSelectedFile(null)
            setToast(null)
            return true
        }

        if (!isFileAllowed(file)) {
            setSelectedFile(null)
            setToast({
                type: 'error',
                title: 'Unsupported file',
                message: 'Please select a PDF, Word, or PowerPoint file.',
            })
            return false
        }

        if (file.size > MAX_FILE_SIZE_BYTES) {
            setSelectedFile(null)
            setToast({
                type: 'error',
                title: 'File too large',
                message: `${file.name} exceeds the 25 MB upload limit.`,
            })
            return false
        }

        setSelectedFile(file)
        setToast({
            type: 'success',
            title: 'File added',
            message: `${file.name} is ready to generate.`,
        })
        return true
    }

    function handleCreateClick() {
        setShowUpload(true)
    }

    function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
        const file = event.target.files?.[0] ?? null
        const accepted = processFile(file)

        if (!accepted) {
            event.target.value = ''
        }
    }

    function handleDragOver(event: DragEvent<HTMLDivElement>) {
        event.preventDefault()
    }

    function handleDrop(event: DragEvent<HTMLDivElement>) {
        event.preventDefault()

        const file = event.dataTransfer.files[0]
        processFile(file)
    }

    function handleRemoveFile() {
        processFile(null)
    }

    async function handleGenerateClick() {
        if (selectedFile === null || isBusy) {
            return
        }

        const formData = new FormData()
        formData.append('file', selectedFile)

        setIsUploading(true)
        setJobId(null)
        setJobStatus(null)

        try {
            const response = await fetch('/api/flashcards/upload', {
                method: 'POST',
                body: formData,
            })

            if (!response.ok) {
                throw new Error(`Upload failed with status ${response.status}`)
            }

            const uploadResponse: UploadResponse = await response.json()
            setJobId(uploadResponse.jobId)
            setToast({
                type: 'success',
                title: 'Generation started',
                message: `${selectedFile.name} was sent for processing.`,
            })
        } catch (error) {
            console.error('Failed to upload document:', error)
            setToast({
                type: 'error',
                title: 'Upload failed',
                message: 'Could not reach the server. Please try again.',
            })
        } finally {
            setIsUploading(false)
        }
    }

    return (
        <main className="app">
            <section className="hero">
                <p className="hero-label">AI-powered study companion</p>
                <h1 className="hero-title">
                    Turn your documents into interactive flashcards
                </h1>
                <p className="hero-description">
                    Upload your study material and generate an interactive flashcard
                    deck in minutes.
                </p>

                {!showUpload && (
                    <button
                        className="primary-button"
                        type="button"
                        onClick={handleCreateClick}
                    >
                        Create Flashcards
                    </button>
                )}
                {showUpload && (
                    <>
                        {/* State and callback functions pass from App to UploadArea as props. */}
                        <UploadArea
                            selectedFile={selectedFile}
                            disabled={isBusy}
                            onRemoveFile={handleRemoveFile}
                            onFileChange={handleFileChange}
                            onDragOver={handleDragOver}
                            onDrop={handleDrop}
                        />

                        {selectedFile && (
                            <div className="generate-actions">
                                <button
                                    className="generate-button"
                                    type="button"
                                    disabled={isBusy}
                                    onClick={handleGenerateClick}
                                >
                                    {isBusy && (
                                        <span className="button-spinner" aria-hidden="true" />
                                    )}
                                    {isUploading
                                        ? 'Uploading Document...'
                                        : isJobProcessing
                                          ? 'Generating Flashcards...'
                                          : 'Generate Flashcards'}
                                </button>

                                <JobStatusPanel jobId={jobId} jobStatus={jobStatus} />
                            </div>
                        )}
                    </>
                )}
            </section>

            <LandingContent />

            {toast && (
                <Toast
                    type={toast.type}
                    title={toast.title}
                    message={toast.message}
                    onClose={() => setToast(null)}
                />
            )}
        </main>
    )
}

export default App
