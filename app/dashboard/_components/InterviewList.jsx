"use client"
import { Button } from '@/components/ui/button';
import { latestAnswers } from '@/lib/interview';
import { db } from '@/utils/db';
import { MockInterview, UserAnswer } from '@/utils/schema';
import { useUser } from '@clerk/nextjs'
import { desc, eq, inArray } from 'drizzle-orm';
import React, { useCallback, useEffect, useState } from 'react'
import InterviewItemCard from './InterviewItemCard';

// answers grouped by interview, or null if they can't be loaded (the list still works without them)
const loadAnswers = async (interviews) => {
  if (interviews.length === 0) return {}
  try {
    const rows = await db.select({
      mockIdRef: UserAnswer.mockIdRef,
      question: UserAnswer.question,
      rating: UserAnswer.rating,
    })
      .from(UserAnswer)
      .where(inArray(UserAnswer.mockIdRef, interviews.map((i) => i.mockId)))
      .orderBy(UserAnswer.id)
    const grouped = {}
    rows.forEach((r) => (grouped[r.mockIdRef] ??= []).push(r))
    return grouped
  } catch (err) {
    console.error(err)
    return null
  }
}

const InterviewList = () => {
  const { user } = useUser();
  const email = user?.primaryEmailAddress?.emailAddress
  const [interviewList, setInterviewList] = useState(null)
  const [failed, setFailed] = useState(false)

  const load = useCallback(async () => {
    if (!email) return
    setFailed(false)
    try {
      const interviews = await db.select()
        .from(MockInterview)
        .where(eq(MockInterview.createdBy, email))
        .orderBy(desc(MockInterview.id))
      const answers = await loadAnswers(interviews)
      setInterviewList(interviews.map((interview) => ({
        interview,
        answers: answers && latestAnswers(answers[interview.mockId] ?? []),
      })))
    } catch (err) {
      console.error(err)
      setFailed(true)
    }
  }, [email])

  useEffect(() => { load() }, [load])

  return (
    <section aria-labelledby='past-interviews'>
      <div className='flex h-[4.5rem] items-end justify-between border-b-2 border-ink pb-2'>
        <h2 id='past-interviews' className='font-display text-2xl font-semibold'>Past interviews</h2>
        {interviewList?.length > 0 && (
          <span className='text-sm text-graphite'>{interviewList.length} total</span>
        )}
      </div>

      {failed ? (
        <div className='py-8' role='alert'>
          <p className='mb-4 text-graphite'>Your interviews didn&apos;t load. Check your connection and try again.</p>
          <Button variant='outline' className='bg-paper' onClick={load}>Try again</Button>
        </div>
      ) : interviewList === null ? (
        <ul aria-busy='true' aria-label='Loading interviews'>
          {[0, 1, 2].map((i) => (
            <li key={i} className='flex items-center justify-between gap-6 border-b border-border py-5'>
              <div className='space-y-2'>
                <div className='h-5 w-40 animate-pulse rounded-sm bg-secondary' />
                <div className='h-4 w-28 animate-pulse rounded-sm bg-secondary' />
              </div>
              <div className='h-9 w-24 animate-pulse rounded-md bg-secondary' />
            </li>
          ))}
        </ul>
      ) : interviewList.length === 0 ? (
        <p className='max-w-[48ch] py-8 leading-relaxed text-graphite'>
          No interviews yet. Fill in the card with a role you&apos;re applying for to get your first questions.
        </p>
      ) : (
        <ul>
          {interviewList.map(({ interview, answers }) => (
            <InterviewItemCard key={interview.mockId} interview={interview} answers={answers} />
          ))}
        </ul>
      )}
    </section>
  )
}

export default InterviewList
