import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import type { CaseStep, PracticeCase } from '../../content/cases'
import { track } from '../lib/analytics'
import { Section } from './Section'

interface Props {
  entry: PracticeCase
  /** Shown once every step is answered and the redesign has been read. */
  children: ReactNode
}

/** One decision at a time. What really happened stays hidden until the reader has chosen. */
export function PracticeSteps({ entry, children }: Props) {
  const { key, steps, redesign } = entry
  // The choice made in each step, in order.
  const [answers, setAnswers] = useState<number[]>([])
  // Steps on the page. The redesign question counts as one more.
  const [shown, setShown] = useState(1)
  const [finished, setFinished] = useState(false)
  const newest = useRef<HTMLDivElement>(null)

  // Moves keyboard and screen reader users to the part that has just appeared.
  useEffect(() => {
    if (shown > 1) newest.current?.focus()
  }, [shown])

  function answer(choice: number) {
    const next = [...answers, choice]
    setAnswers(next)
    if (next.length === 1) track('case_start', { case_id: key })
    if (next.length === steps.length) {
      track('case_finish', {
        case_id: key,
        strong_answers: next.filter((picked, index) => steps[index].choices[picked].strong).length,
      })
    }
  }

  return (
    <>
      {steps.slice(0, shown).map((step, index) => (
        <Section key={index} title={`Step ${index + 1} of ${steps.length}`}>
          <div ref={index === shown - 1 ? newest : undefined} tabIndex={-1} className="oj-step">
            <Step step={step} picked={answers[index]} onPick={answer} />
            {answers.length === index + 1 && shown === index + 1 && (
              <button type="button" className="oj-button" onClick={() => setShown(shown + 1)}>
                {index + 1 < steps.length ? 'Next step' : 'Last question'}
              </button>
            )}
          </div>
        </Section>
      ))}

      {shown > steps.length && (
        <Section title="Now redesign it">
          <div ref={newest} tabIndex={-1} className="oj-step">
            <h3 className="oj-question">{redesign.question}</h3>
            {finished ? (
              <>
                <p>A strong answer covers most of this. The advice is ours.</p>
                <ul className="oj-list oj-bullets">
                  {redesign.points.map(point => <li key={point}>{point}</li>)}
                </ul>
              </>
            ) : (
              <>
                <p>Say your answer out loud, or write it down, before you compare.</p>
                <button type="button" className="oj-button" onClick={() => setFinished(true)}>Compare your answer</button>
              </>
            )}
          </div>
        </Section>
      )}

      {finished && children}
    </>
  )
}

function Step({ step, picked, onPick }: { step: CaseStep; picked: number | undefined; onPick: (choice: number) => void }) {
  const done = picked !== undefined
  return (
    <>
      <p>{step.situation}</p>
      <h3 className="oj-question">{step.question}</h3>
      <ul className="oj-choices">
        {step.choices.map((choice, index) => (
          <li key={choice.text}>
            <button
              type="button"
              aria-pressed={index === picked}
              aria-disabled={done}
              onClick={() => { if (!done) onPick(index) }}
            >
              {choice.text}
            </button>
            {done && (
              <p>
                <strong>{choice.strong ? 'Strong answer.' : 'Weaker answer.'}</strong> {choice.feedback}
              </p>
            )}
          </li>
        ))}
      </ul>
      <div aria-live="polite">
        {done && (
          <div className="oj-happened">
            <h3>What happened</h3>
            <p>{step.happened}</p>
          </div>
        )}
      </div>
    </>
  )
}
