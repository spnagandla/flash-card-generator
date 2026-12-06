export type UploadResponse = {
    jobId: string
}

export type JobStatus = 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED'

export type JobStatusResponse = {
    jobId: string
    status: JobStatus
    fileName: string
    progress: number
    error: string | null
}

export type Flashcard = {
    question: string
    answer: string
    explanation: string
    distractors: string[]
    incorrectExplanations: string[]
    difficulty: string
    tags: string[]
    cognitiveLevel: string
    groundingType: string
    confidence: number
    sourceSnippet: string
}

export type FlashcardResultResponse = {
    jobId: string
    fileName: string
    flashcards: Flashcard[]
}

export type ToastMessage = {
    type: 'error' | 'success'
    title: string
    message: string
}
