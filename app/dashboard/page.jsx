import React from 'react'
import AddNewInterview from './_components/AddNewInterview'
import InterviewList from './_components/InterviewList'
import { PageHeading } from '@/components/Brand'

const Dashboard = () => {
  return (
    <>
      <PageHeading title='Your interviews'>
        <p>
          Tell us the role you&apos;re going for. You&apos;ll get questions written for it,
          answer them out loud, and see feedback on each answer.
        </p>
      </PageHeading>

      <div className='grid items-start gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16'>
        <AddNewInterview />
        <InterviewList />
      </div>
    </>
  )
}

export default Dashboard
