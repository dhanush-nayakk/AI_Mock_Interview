"use client"
import { db } from '@/utils/db'
import { MockInterview } from '@/utils/schema'
import { eq } from 'drizzle-orm'
import React, { use, useEffect, useState } from 'react'
import QuestionsSection from './_component/QuestionsSection'
import dynamic from 'next/dynamic'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { BackLink } from '@/components/Brand'
import { toQuestionList } from '@/lib/interview'

// the speech library reads `window` on import, so rendering this on the server would crash the page
const RecordAnswerSection = dynamic(() => import('./_component/RecordAnswerSection'), {
    ssr: false,
    loading: () => <div className='h-11 animate-pulse rounded-md bg-secondary' aria-hidden='true' />,
})

const StartInterview = ({ params }) => {
    const { interviewId } = use(params)
    const [interviewData, setInterviewData] = useState();
    const [mockInterviewQuestion, setMockInterviewQuestion] = useState();
    const [activeQuestionIndex, setActiveQuestionIndex] = useState(0)
    const [answered, setAnswered] = useState(() => new Set())
    // recording or saving; moving on now would lose the answer
    const [busy, setBusy] = useState(false)

    useEffect(() => {
        db.select().from(MockInterview)
            .where(eq(MockInterview.mockId, interviewId))
            .then((result) => {
                setMockInterviewQuestion(toQuestionList(result[0].jsonMockResp))
                setInterviewData(result[0])
            })
            .catch((err) => {
                console.error(err)
                setMockInterviewQuestion([])
            })
    }, [interviewId])

    const total = mockInterviewQuestion?.length ?? 0
    const isLast = activeQuestionIndex === total - 1
    const feedbackHref = '/dashboard/interview/' + interviewId + '/feedback'

    return (
        <div className='pt-8 md:pt-10'>
            <BackLink href={'/dashboard/interview/' + interviewId}>Interview brief</BackLink>

            <div className='mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between'>
                <div>
                    <p className='text-graphite'>{interviewData?.jobPosition ?? ' '}</p>
                    <h1 className='font-display text-3xl font-semibold md:text-4xl' aria-live='polite'>
                        {total ? `Question ${activeQuestionIndex + 1} of ${total}` : 'Loading questions…'}
                    </h1>
                </div>

                {total > 0 && (
                    <nav aria-label='Questions'>
                        <ol className='flex flex-wrap gap-2'>
                            {mockInterviewQuestion.map((_, i) => {
                                const current = i === activeQuestionIndex
                                const done = answered.has(i)
                                return (
                                    <li key={i}>
                                        <button
                                            type='button'
                                            disabled={busy && !current}
                                            onClick={() => setActiveQuestionIndex(i)}
                                            aria-current={current ? 'step' : undefined}
                                            aria-label={`Question ${i + 1}${done ? ', answered' : ''}`}
                                            className={`grid size-9 place-items-center rounded-full border text-sm font-semibold tabular-nums transition-colors disabled:pointer-events-none disabled:opacity-50 ${current
                                                ? 'border-ink bg-ink text-white'
                                                : done
                                                    ? 'border-ink bg-paper text-ink'
                                                    : 'border-border bg-transparent text-graphite hover:border-ink hover:text-ink'
                                                }`}
                                        >
                                            {done && !current ? '✓' : i + 1}
                                        </button>
                                    </li>
                                )
                            })}
                        </ol>
                    </nav>
                )}
            </div>

            {mockInterviewQuestion && total === 0 ? (
                <p className='text-graphite'>
                    This interview has no readable questions. Go back to your interviews and create a new one.
                </p>
            ) : (
                <div className='grid items-start gap-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-14'>
                    <QuestionsSection
                        mockInterviewQuestion={mockInterviewQuestion}
                        activeQuestionIndex={activeQuestionIndex}
                    />
                    <RecordAnswerSection
                        mockInterviewQuestion={mockInterviewQuestion}
                        activeQuestionIndex={activeQuestionIndex}
                        interviewData={interviewData}
                        answered={answered.has(activeQuestionIndex)}
                        onBusyChange={setBusy}
                        onSaved={(i) => setAnswered((prev) => new Set(prev).add(i))}
                    />
                </div>
            )}

            {total > 0 && (
                <div className='mt-12 flex flex-wrap-reverse items-center justify-between gap-3 border-t border-border pt-6'>
                    <Button
                        variant='ghost'
                        disabled={busy || activeQuestionIndex === 0}
                        onClick={() => setActiveQuestionIndex(activeQuestionIndex - 1)}
                    >
                        <ChevronLeft aria-hidden='true' />Previous
                    </Button>
                    <div className='flex w-full justify-end gap-3 max-sm:flex-row-reverse max-sm:[&>[data-slot=button]]:flex-1 sm:w-auto'>
                        {!isLast && !busy && (
                            <Button asChild variant='ghost'>
                                <Link href={feedbackHref}>Finish early</Link>
                            </Button>
                        )}
                        {isLast && busy ? (
                            <Button size='lg' disabled>Finish and see feedback</Button>
                        ) : isLast ? (
                            <Button asChild size='lg'>
                                <Link href={feedbackHref}>Finish and see feedback</Link>
                            </Button>
                        ) : (
                            <Button size='lg' disabled={busy} onClick={() => setActiveQuestionIndex(activeQuestionIndex + 1)}>
                                Next question<ChevronRight aria-hidden='true' />
                            </Button>
                        )}
                    </div>
                </div>
            )}
        </div>
    )
}

export default StartInterview
