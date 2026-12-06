import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import './LandingShowcase.css'

const QUESTIONS = [
    { question: 'Which data structure follows first in, first out?', options: ['Stack', 'Queue', 'Tree', 'Graph'], answer: 1, explanation: 'A queue removes items in the order they arrived. First in, first out.' },
    { question: 'Which Java keyword creates a subclass?', options: ['extends', 'import', 'implements', 'instanceof'], answer: 0, explanation: 'Use extends to inherit from a class: class Dog extends Animal.' },
]

function subscribeToMotionPreference(onChange: () => void) {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
}

function prefersReducedMotion() {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

type DemoProps = { kind: 'upload' | 'flip' | 'practice' }

function ProductDemo({ kind }: Readonly<DemoProps>) {
    const sceneRef = useRef<HTMLDivElement>(null)
    const [visible, setVisible] = useState(false)
    const [tick, setTick] = useState(0)
    const [manualAnswer, setManualAnswer] = useState<number | null>(null)
    const reduceMotion = useSyncExternalStore(subscribeToMotionPreference, prefersReducedMotion)
    const playing = visible && !reduceMotion && manualAnswer === null
    const question = QUESTIONS[Math.floor(tick / 4) % QUESTIONS.length]
    const selection = manualAnswer ?? (tick % 4 >= 2 ? question.answer : null)

    useEffect(() => {
        const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.25 })
        if (sceneRef.current) observer.observe(sceneRef.current)
        return () => observer.disconnect()
    }, [])

    useEffect(() => {
        if (!playing || kind !== 'practice') return
        const timer = window.setInterval(() => {
            if (!document.hidden) setTick(previous => previous + 1)
        }, 2200)
        return () => window.clearInterval(timer)
    }, [playing, kind])

    return (
        <div ref={sceneRef} className={`product-scene scene-${kind}${playing ? ' is-playing' : ''}`}>
            <div className="scene-decoration scene-decoration-one" aria-hidden="true" />
            <div className="scene-decoration scene-decoration-two" aria-hidden="true" />
            {kind === 'upload' && (
                <div className="upload-story" role="img" aria-label="Animated illustration of lecture notes becoming a study deck">
                    <div className="notes-sheet">
                        <div className="notes-sheet-heading"><span>LECTURE NOTES</span><span>01</span></div>
                        <strong>Data structures</strong>
                        <p>A queue follows FIFO.</p><p>First in. First out.</p>
                        <div className="notes-lines" aria-hidden="true"><i /><i /><i /></div>
                        <span className="notes-highlight" aria-hidden="true" />
                    </div>
                    <div className="upload-transfer" aria-hidden="true">↓</div>
                    <div className="upload-destination"><span aria-hidden="true">✦</span><div><strong>Your next study deck</strong><span>Built from your material</span></div><span className="upload-done" aria-hidden="true">✓</span></div>
                </div>
            )}
            {kind === 'flip' && (
                <div className="flip-story" role="img" aria-label="A flashcard flips between What is FIFO and First in, first out">
                    <div className="flip-stack" aria-hidden="true" />
                    <div className="flip-card">
                        <div className="flip-face flip-front">
                            <span className="demo-label">DATA STRUCTURES</span>
                            <div className="queue-illustration" aria-hidden="true"><span>01</span><span>02</span><span>03</span><b>→</b></div>
                            <h3>What does FIFO mean?</h3>
                            <span className="flip-footnote">One concept. One clear question.</span>
                        </div>
                        <div className="flip-face flip-back">
                            <span className="demo-label">THE IDEA, EXPLAINED</span>
                            <span className="flip-answer-icon" aria-hidden="true">↳</span>
                            <h3>First in,<br />first out.</h3>
                            <p>Like a queue of students.<br />The first to arrive goes first.</p>
                        </div>
                    </div>
                    <span className="scene-bottom-label">A little recall goes a long way.</span>
                </div>
            )}
            {kind === 'practice' && (
                <div className="practice-story">
                    <div className="practice-topline"><span className="demo-label">TRY A LITTLE PRACTICE</span><span>{Math.floor(tick / 4) % QUESTIONS.length + 1} / 2</span></div>
                    <h3>{question.question}</h3>
                    <div className="practice-options" role="group" aria-label="Sample answer choices">
                        {question.options.map((option, index) => (
                            <button type="button" key={option} disabled={selection !== null}
                                className={selection !== null && index === question.answer ? 'demo-correct' : selection === index ? 'demo-incorrect' : tick % 4 === 1 && index === question.answer ? 'demo-hover' : ''}
                                onClick={() => setManualAnswer(index)}>
                                <span>{String.fromCharCode(65 + index)}</span>{option}
                                {selection !== null && index === question.answer && <span aria-label="Correct answer">✓</span>}
                            </button>
                        ))}
                    </div>
                    <div className="practice-explanation">
                        {selection !== null ? <p><strong>{selection === question.answer ? 'Exactly right. ' : 'Here is the idea. '}</strong>{question.explanation}</p> : <p>Watch the demo, or choose an answer yourself.</p>}
                    </div>
                    <button type="button" className="practice-next" onClick={() => {
                        setManualAnswer(null)
                        setTick(previous => previous + (4 - previous % 4))
                    }}>Next question <span aria-hidden="true">→</span></button>
                </div>
            )}
        </div>
    )
}

export default function LandingShowcase() {
    return (
        <section className="landing-stories" aria-labelledby="stories-title">
            <div className="stories-intro">
                <div><p className="section-eyebrow">FROM YOUR NOTES TO YOUR NEXT AHA.</p><h2 id="stories-title">See your study routine<br />in a new light.</h2></div>
            </div>
            <section className="story-row" aria-labelledby="upload-story-title">
                <div className="story-copy"><span className="story-step">01 / BRING YOUR MATERIAL</span><h3 id="upload-story-title">Good notes deserve<br />a second life.</h3><p>That lecture PDF. Those slides. Your Word document. Start with what you already have, and turn it into questions worth practicing.</p><div className="story-formats"><span>PDF</span><span>Word</span><span>PowerPoint</span></div></div>
                <ProductDemo kind="upload" />
            </section>
            <section className="story-row story-row-reverse" aria-labelledby="flip-story-title">
                <div className="story-copy"><span className="story-step">02 / FIND THE IMPORTANT IDEAS</span><h3 id="flip-story-title">Less searching.<br />More understanding.</h3><p>Practice the concepts in your material with focused questions, clear answers, and explanations you can return to. Each card gives you something to think about.</p><span className="story-detail">Questions + explanations + source context</span></div>
                <ProductDemo kind="flip" />
            </section>
            <section className="story-row" aria-labelledby="practice-story-title">
                <div className="story-copy"><span className="story-step">03 / MAKE IT STICK</span><h3 id="practice-story-title">A question.<br />A choice.<br />A little more confidence.</h3><p>Choose an answer and learn why it works. Mark the tricky ones for review, revisit any question, and see how you did.</p><span className="story-detail">Try the preview. The next answer is yours.</span></div>
                <ProductDemo kind="practice" />
            </section>
        </section>
    )
}
