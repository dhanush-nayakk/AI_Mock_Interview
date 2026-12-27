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
import { GradeMark } from '@/components/GradeMark'
import { averageScore, formatScore, latestAnswers, toScore } from '@/lib/interview'

const Feedback = ({ params }) => {
  const { interviewId } = use(params)
  const [rows, setRows] = useState(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    db.select()
      .from(UserAnswer)
      .where(eq(UserAnswer.mockIdRef, interviewId))
      .orderBy(UserAnswer.id)
      .then(setRows)
      .catch((err) => {
        console.error(err)
        setFailed(true)
      })
  }, [interviewId])

  const feedbackList = useMemo(() => rows && latestAnswers(rows), [rows])
  const average = useMemo(() => averageScore(feedbackList ?? []), [feedbackList])

  // the answer with the most to gain starts open
  const weakestId = useMemo(() => {
    let weakest = null
    feedbackList?.forEach((r) => {
      const score = toScore(r.rating)
      if (score !== null && (!weakest || score < weakest.score)) weakest = { id: r.id, score }
    })
    return weakest?.id ?? feedbackList?.[0]?.id
  }, [feedbackList])

  const back = <BackLink href='/dashboard'>All interviews</BackLink>

  if (failed) {
    return (
      <>
        <PageHeading title="Your feedback didn't load" back={back}>
          <p>Your answers are still saved. Check your connection and reload the page.</p>
        </PageHeading>
        <Button size='lg' onClick={() => window.location.reload()}>Reload page</Button>
      </>
    )
  }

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
            {feedbackList.length > 1
              ? 'Your lowest-scoring answer is open, since it has the most to gain. Open the others to compare them with a model answer.'
              : 'Compare your answer with the model answer, and read what to work on.'}
          </p>
        </PageHeading>
        {average !== null && (
          <div className='flex items-center gap-4 pb-8 md:pb-10'>
            <GradeMark>{formatScore(average)}</GradeMark>
            <p className='max-w-[14ch] text-sm leading-snug text-graphite'>
              average out of 10, across {feedbackList.length} {feedbackList.length === 1 ? 'answer' : 'answers'}
            </p>
          </div>
        )}
      </div>

      <ol className='border-t-2 border-ink'>
        {feedbackList.map((item, index) => {
          const score = toScore(item.rating)
          return (
            <li key={item.id} className='border-b border-border'>
              <Collapsible defaultOpen={item.id === weakestId}>
                <CollapsibleTrigger className='group flex w-full items-start gap-4 py-5 text-left md:gap-6'>
                  <span className='w-6 shrink-0 pt-1 font-display text-lg text-graphite tabular-nums'>{index + 1}</span>
                  <span className='min-w-0 flex-1 font-display text-xl leading-snug font-medium'>{item.question}</span>
                  {score !== null && <GradeMark size='sm'>{formatScore(score)}</GradeMark>}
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
