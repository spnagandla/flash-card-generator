import LandingShowcase from './LandingShowcase'

const CAPABILITIES = [
    'PDF, Word, and PowerPoint',
    'Multiple-choice practice',
    'Plausible distractors',
    'Answer explanations',
    'Source snippets',
    'Difficulty levels',
]

export default function LandingContent() {
    return (
        <>
            <LandingShowcase />
            <section className="capability-strip" aria-label="Product capabilities">
                <div className="capability-track">
                    <ul className="capability-list">
                        {CAPABILITIES.map((capability) => (
                            <li key={capability}>{capability}</li>
                        ))}
                    </ul>
                    <ul className="capability-list" aria-hidden="true">
                        {CAPABILITIES.map((capability) => (
                            <li key={`${capability}-duplicate`}>{capability}</li>
                        ))}
                    </ul>
                </div>
            </section>

            <section className="learning-benefits" aria-labelledby="benefits-title">
                <p className="section-eyebrow">Currently in early access</p>
                <h2 id="benefits-title">Built for focused learning</h2>
                <p className="section-description">
                    Move from uploaded material to active practice with questions,
                    feedback, and context designed to reinforce understanding.
                </p>

                <div className="benefit-grid">
                    <article className="benefit-card">
                        <span className="benefit-number" aria-hidden="true">01</span>
                        <h3>Grounded in your material</h3>
                        <p>
                            Generate questions from the concepts in your PDF, Word,
                            or PowerPoint document.
                        </p>
                    </article>
                    <article className="benefit-card">
                        <span className="benefit-number" aria-hidden="true">02</span>
                        <h3>Practice active recall</h3>
                        <p>
                            Work through multiple-choice questions with plausible
                            distractors instead of passively rereading notes.
                        </p>
                    </article>
                    <article className="benefit-card">
                        <span className="benefit-number" aria-hidden="true">03</span>
                        <h3>Learn from feedback</h3>
                        <p>
                            Review explanations and source context to understand why
                            an answer is correct.
                        </p>
                    </article>
                </div>
            </section>
        </>
    )
}
