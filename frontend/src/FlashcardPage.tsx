import { useRef, useState } from 'react'
import type { Flashcard, FlashcardResultResponse } from './types'
import './FlashcardPage.css'

type FlashcardPageProps = {
    deck: FlashcardResultResponse
    onBack: () => void
}

function createChoices(card: Flashcard) {
    const choices = [
        { id: 0, text: card.answer, explanation: card.explanation },
        ...card.distractors.map((text, index) => ({
            id: index + 1,
            text,
            explanation: card.incorrectExplanations[index],
        })),
    ]

    // Shuffle once per session so the correct answer has no fixed position.
    for (let index = choices.length - 1; index > 0; index--) {
        const other = Math.floor(Math.random() * (index + 1))
        ;[choices[index], choices[other]] = [choices[other], choices[index]]
    }
    return choices
}

function FlashcardPage({ deck, onBack }: Readonly<FlashcardPageProps>) {
    const [cardIndex, setCardIndex] = useState(0)
    const [choices] = useState(() => deck.flashcards.map(createChoices))
    const [answers, setAnswers] = useState<(number | null)[]>(
        () => deck.flashcards.map(() => null),
    )
    const [reviewMarks, setReviewMarks] = useState<boolean[]>(
        () => deck.flashcards.map(() => false),
    )
    const questionRef = useRef<HTMLHeadingElement>(null)
    const card = deck.flashcards[cardIndex]
    const deckTitle = deck.fileName.replace(/\.(pdf|docx?|pptx?)$/i, '').trim()
    const selectedId = answers[cardIndex]
    const answered = answers.filter(answer => answer !== null).length
    const score = answers.filter(answer => answer === 0).length
    const finished = answered === deck.flashcards.length
    const markedCount = reviewMarks.filter(Boolean).length

    function toggleReview() {
        setReviewMarks(previous => previous.map((marked, index) => index === cardIndex ? !marked : marked))
    }

    function selectAnswer(id: number) {
        if (answers[cardIndex] !== null) return
        setAnswers(previous => previous.map((answer, index) => index === cardIndex ? id : answer))
    }

    function changeCard(index: number) {
        setCardIndex(index)
        questionRef.current?.focus()
    }

    function restart() {
        setAnswers(deck.flashcards.map(() => null))
        setReviewMarks(deck.flashcards.map(() => false))
        changeCard(0)
    }

    if (!card) {
        return (
            <section className="flashcard-page">
                <h1>This deck has no flashcards.</h1>
                <button className="study-button" onClick={onBack}>Upload another document</button>
            </section>
        )
    }

    return (
        <section className="flashcard-page flashcard-layout" aria-label="Flashcard practice">
            <nav className="question-panel" aria-label="Jump to a question">
                <div className="question-panel-heading">
                    <p className="question-panel-title">Questions</p>
                    <span aria-label={`${answered} of ${deck.flashcards.length} answered`}>
                        {answered}/{deck.flashcards.length}
                    </span>
                </div>
                <div className="question-numbers">
                {deck.flashcards.map((_, index) => {
                    const isAnswered = answers[index] !== null
                    return (
                        <button key={index} type="button"
                            className={`question-number${isAnswered ? ' is-answered' : ''}`}
                            aria-current={index === cardIndex ? 'step' : undefined}
                            aria-label={`Question ${index + 1}, ${isAnswered ? 'answered' : 'unanswered'}${reviewMarks[index] ? ', marked for review' : ''}`}
                            title={`Question ${index + 1} · ${index === cardIndex ? 'Current question' : isAnswered ? 'Answered' : 'Not answered yet'}`}
                            onClick={() => changeCard(index)}>
                            {index + 1}{isAnswered && <span className="question-check" aria-hidden="true">✓</span>}
                            {reviewMarks[index] && <span className="question-review-marker" aria-hidden="true">⚑</span>}
                        </button>
                    )
                })}
                </div>
                {markedCount > 0 && (
                    <p className="review-count" role="status">⚑ {markedCount} marked for review</p>
                )}
                {finished && (
                    <div className="study-summary" role="status">
                        <strong>Practice complete</strong>
                        <p>{score} of {deck.flashcards.length} correct</p>
                        <span>Pick a number to review.</span>
                    </div>
                )}
            </nav>
            <div className="study-main">
                <header className="study-header">
                    <div>
                        <p className="section-eyebrow">Your practice session</p>
                        <h1>{deckTitle}</h1>
                    </div>
                    <div className="study-header-actions">
                        <button type="button" className="study-button study-restart" onClick={restart}>Start over</button>
                        <button type="button" className="study-button" onClick={onBack}>New document</button>
                    </div>
                </header>
                <div className="study-progress-label">
                    <span>Card {cardIndex + 1} of {deck.flashcards.length}</span>
                    <span>{answered} answered · {score} correct</span>
                </div>
                <progress className="study-progress" value={answered} max={deck.flashcards.length}
                    aria-label="Questions answered" />

                <article className="study-card">
                    <div className="study-card-toolbar">
                    <div className="study-tags">
                        <span>{card.difficulty}</span>
                        {card.tags.map((tag, index) => <span key={`${tag}-${index}`}>{tag}</span>)}
                    </div>
                        <button type="button" className="review-toggle"
                            aria-pressed={reviewMarks[cardIndex]} onClick={toggleReview}>
                            <span aria-hidden="true">⚑</span>
                            {reviewMarks[cardIndex] ? 'Marked for review' : 'Mark for review'}
                        </button>
                    </div>
                    <h2 ref={questionRef} tabIndex={-1}>{card.question}</h2>
                    {selectedId === null && <p className="study-hint">Choose an answer.</p>}
                    <div className="study-choices" role="group" aria-label="Answer choices">
                        {choices[cardIndex].map((choice, index) => {
                            const revealed = selectedId !== null
                            const correct = revealed && choice.id === 0
                            const incorrect = revealed && choice.id === selectedId && choice.id !== 0
                            return (
                                <button key={choice.id} type="button"
                                    className={`study-choice${correct ? ' is-correct' : ''}${incorrect ? ' is-incorrect' : ''}`}
                                    disabled={revealed} aria-pressed={choice.id === selectedId}
                                    onClick={() => selectAnswer(choice.id)}>
                                    <span className="choice-letter">{String.fromCharCode(65 + index)}</span>
                                    <span>{choice.text}</span>
                                    {correct && <strong>Correct answer</strong>}
                                    {incorrect && <strong>Your answer</strong>}
                                </button>
                            )
                        })}
                    </div>
                    <div aria-live="polite" aria-atomic="true">
                        {selectedId !== null && (
                            <section className="study-feedback">
                                <h3>{selectedId === 0 ? 'Correct!' : 'Not quite — here’s why'}</h3>
                                {selectedId !== 0 && <p>{choices[cardIndex].find(choice => choice.id === selectedId)?.explanation}</p>}
                                    <p>{card.explanation}</p>
                                {card.sourceSnippet && (
                                    <details>
                                        <summary>View source context{card.groundingType === 'enrichment' ? ' (extended concept)' : ''}</summary>
                                        <blockquote>{card.sourceSnippet}</blockquote>
                                    </details>
                                )}
                            </section>
                        )}
                    </div>
                </article>
                <nav className="study-navigation" aria-label="Card navigation">
                    <button type="button" className="study-button" disabled={cardIndex === 0}
                        onClick={() => changeCard(cardIndex - 1)}>
                        <span aria-hidden="true">← </span>Previous
                    </button>
                    <span className="navigation-position">{cardIndex + 1} / {deck.flashcards.length}</span>
                    <button type="button" className="study-button study-button-primary" disabled={cardIndex === deck.flashcards.length - 1}
                        onClick={() => changeCard(cardIndex + 1)}>
                        Next<span aria-hidden="true"> →</span>
                    </button>
                </nav>
            </div>
        </section>
    )
}

export default FlashcardPage
