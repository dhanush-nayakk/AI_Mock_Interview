"use client"
import { db } from '@/utils/db';
import { MockInterview } from '@/utils/schema';
import { useUser } from '@clerk/nextjs'
import { desc, eq } from 'drizzle-orm';
import React, { useEffect, useState } from 'react'
import InterviewItemCard from './InterviewItemCard';

const InterviewList = () => {
  const { user } = useUser();
  const [interviewList, setInterviewList] = useState(null)

  useEffect(() => {
    if (!user) return
    const email = user.primaryEmailAddress?.emailAddress
    db.select()
      .from(MockInterview)
      .where(eq(MockInterview.createdBy, email))
      .orderBy(desc(MockInterview.id))
      .then(setInterviewList)
      .catch((err) => {
        console.error(err)
        setInterviewList([])
      })
  }, [user])

  return (
    <section aria-labelledby='past-interviews'>
      <div className='flex items-baseline justify-between border-b-2 border-ink pb-2'>
        <h2 id='past-interviews' className='font-display text-2xl font-semibold'>Past interviews</h2>
        {interviewList?.length > 0 && (
          <span className='text-sm text-graphite'>{interviewList.length} total</span>
        )}
      </div>

      {interviewList === null ? (
        <ul aria-busy='true' aria-label='Loading interviews'>
          {[0, 1, 2].map((i) => (
            <li key={i} className='flex items-center justify-between border-b border-border py-5'>
              <div className='space-y-2'>
                <div className='h-5 w-48 animate-pulse rounded-sm bg-secondary' />
                <div className='h-4 w-32 animate-pulse rounded-sm bg-secondary' />
              </div>
              <div className='h-8 w-40 animate-pulse rounded-md bg-secondary' />
            </li>
          ))}
        </ul>
      ) : interviewList.length === 0 ? (
        <p className='py-8 text-graphite'>
          No interviews yet. Fill in a new interview card to get your first set of questions.
        </p>
      ) : (
        <ul>
          {interviewList.map((interview) => (
            <InterviewItemCard key={interview.mockId} interview={interview} />
          ))}
        </ul>
      )}
    </section>
  )
}

export default InterviewList
