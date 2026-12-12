"use client"
import { db } from '@/utils/db'
import { UserAnswer } from '@/utils/schema'
import { eq } from 'drizzle-orm'
import React, { use, useEffect, useMemo, useState } from 'react'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import { ChevronDown } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { BackLink, PageHeading } from '@/components/Brand'

// ratings come back as "7", "7/10" or 7
const toScore = (rating) => {
  const n = parseFloat(String(rating ?? ''))
  return Number.isFinite(n) ? n : null
}
const fmt = (n) => (Number.isInteger(n) ? String(n) : n.toFixed(1))

/** A red-pen loop around a grade, like one marked by hand. */
const GradeMark = ({ children, size = 'lg' }) => (
  <span className={`relative inline-grid place-items-center font-display font-semibold text-rule-red tabular-nums ${size === 'lg' ? 'h-28 w-40 text-5xl' : 'h-10 w-14 text-lg'}`}>
    <svg viewBox='0 0 160 112' className='absolute inset-0 size-full' aria-hidden='true' preserveAspectRatio='none'>
      <path
        d='M30 22 C 60 4, 128 6, 148 38 C 164 70, 120 104, 72 104 C 22 104, 4 76, 12 50 C 18 30, 44 16, 92 14'
        fill='none'
        stroke='currentColor'
        strokeWidth={size === 'lg' ? 3 : 6}
        strokeLinecap='round'
        vectorEffect='non-scaling-stroke'
      />
    </svg>
    <span className='relative'>{children}</span>
  </span>
)

const Feedback = ({ params }) => {
  const { interviewId } = use(params)
  const [rows, setRows] = useState(null)

  useEffect(() => {
    db.select()
      .from(UserAnswer)
      .where(eq(UserAnswer.mockIdRef, interviewId))
      .orderBy(UserAnswer.id)
      .then(setRows)
      .catch((err) => {
        console.error(err)
        setRows([])
      })
  }, [interviewId])

  // keep only the latest attempt at each question; a Map keeps first-asked order
  const feedbackList = useMemo(() => {
    if (!rows) return null
    const byQuestion = new Map()
    rows.forEach((r) => byQuestion.set(r.question, r))
    return [...byQuestion.values()]
  }, [rows])

  const average = useMemo(() => {
    const scores = (feedbackList ?? []).map((r) => toScore(r.rating)).filter((n) => n !== null)
    return scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : null
  }, [feedbackList])

  const back = <BackLink href='/dashboard'>All interviews</BackLink>

  if (feedbackList === null) {
    return (
      <PageHeading title='Your feedback' back={back}>
        <p>Loading your answers…</p>
      </PageHeading>
    )
  }

  if (feedbackList.length === 0) {
    return (
      <>
        <PageHeading title='No feedback yet' back={back}>
          <p>Record an answer to at least one question and its feedback will appear here.</p>
        </PageHeading>
        <Button asChild size='lg'>
          <Link href={'/dashboard/interview/' + interviewId + '/start'}>Go to the questions</Link>
        </Button>
      </>
    )
  }

  return (
    <>
      <div className='flex flex-col gap-2 md:flex-row md:items-end md:justify-between'>
        <PageHeading title='Your feedback' back={back}>
          <p>
            Open each question to compare your answer with a model answer, and read what to work on.
          </p>
        </PageHeading>
        {average !== null && (
          <div className='flex items-center gap-4 pb-8 md:pb-10'>
            <GradeMark>{fmt(average)}</GradeMark>
            <p className='max-w-[14ch] text-sm leading-snug text-graphite'>
              average out of 10 across {feedbackList.length} {feedbackList.length === 1 ? 'answer' : 'answers'}
            </p>
          </div>
        )}
      </div>

      <ol className='border-t-2 border-ink'>
        {feedbackList.map((item, index) => {
          const score = toScore(item.rating)
          return (
            <li key={item.id} className='border-b border-border'>
              <Collapsible>
                <CollapsibleTrigger className='group flex w-full items-start gap-4 py-5 text-left md:gap-6'>
                  <span className='w-6 shrink-0 pt-1 font-display text-lg text-graphite tabular-nums'>{index + 1}</span>
                  <span className='min-w-0 flex-1 font-display text-xl leading-snug font-medium'>{item.question}</span>
                  {score !== null && <GradeMark size='sm'>{fmt(score)}</GradeMark>}
                  <ChevronDown className='mt-1.5 size-5 shrink-0 text-graphite transition-transform group-data-[state=open]:rotate-180' aria-hidden='true' />
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <div className='grid gap-x-10 gap-y-6 pb-8 md:grid-cols-2 md:pl-12'>
                    <div>
                      <h3 className='mb-1.5 text-sm font-semibold'>Your answer</h3>
                      <p className='leading-relaxed text-graphite'>{item.userAns}</p>
                    </div>
                    <div>
                      <h3 className='mb-1.5 text-sm font-semibold'>Model answer</h3>
                      <p className='leading-relaxed text-graphite'>{item.correctAns}</p>
                    </div>
                    <div className='index-card md:col-span-2'>
                      <div className='index-card-head'>
                        <h3 className='font-display text-lg font-semibold'>What to work on</h3>
                      </div>
                      <p className='index-card-body'>{item.feedback}</p>
                    </div>
                  </div>
                </CollapsibleContent>
              </Collapsible>
            </li>
          )
        })}
      </ol>

      <div className='mt-10 flex flex-wrap gap-3'>
        <Button asChild size='lg'>
          <Link href={'/dashboard/interview/' + interviewId}>Practice again</Link>
        </Button>
        <Button asChild size='lg' variant='ghost'>
          <Link href='/dashboard'>Back to all interviews</Link>
        </Button>
      </div>
    </>
  )
}

export default Feedback
