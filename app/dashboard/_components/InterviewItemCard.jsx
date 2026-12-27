import { Button } from '@/components/ui/button'
import { GradeMark } from '@/components/GradeMark'
import { averageScore, countQuestions, formatScore, yearsLabel } from '@/lib/interview'
import moment from 'moment'
import Link from 'next/link'
import React from 'react'

const InterviewItemCard = ({ interview, answers }) => {
    const base = '/dashboard/interview/' + interview.mockId
    const total = countQuestions(interview.jsonMockResp)
    const answered = answers?.length ?? 0
    const average = averageScore(answers ?? [])
    const created = moment(interview.createdAt, 'DD-MM-YYYY', true)

    return (
        <li className='grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-5 gap-y-4 border-b border-border py-5 sm:grid-cols-[minmax(0,1fr)_4.75rem_auto]'>
            <div className='min-w-0'>
                <h3 className='line-clamp-2 font-display text-xl leading-snug font-semibold'>{interview.jobPosition}</h3>
                <p className='mt-0.5 text-sm text-graphite'>
                    {yearsLabel(interview.jobExperience)} of experience
                    {created.isValid() && `, created ${created.format('D MMM YYYY')}`}
                </p>
                {/* answers is null when they could not be loaded */}
                {answers && (
                    <p className='mt-0.5 text-sm text-graphite'>
                        {answered === 0
                            ? 'Not started'
                            : total > 0 ? `${Math.min(answered, total)} of ${total} answered` : `${answered} answered`}
                    </p>
                )}
            </div>

            <div className='sm:justify-self-center'>
                {average !== null && (
                    <>
                        <span className='sr-only'>Average score {formatScore(average)} out of 10</span>
                        <span aria-hidden='true'><GradeMark size='md'>{formatScore(average)}</GradeMark></span>
                    </>
                )}
            </div>

            <div className='col-span-2 flex gap-2 sm:col-span-1 sm:w-24 sm:flex-col'>
                <Button asChild className='flex-1 sm:flex-none'>
                    <Link href={base} aria-label={`Practice ${interview.jobPosition}`}>Practice</Link>
                </Button>
                {(answered > 0 || !answers) && (
                    <Button asChild variant='outline' className='flex-1 bg-paper sm:flex-none'>
                        <Link href={base + '/feedback'} aria-label={`Feedback for ${interview.jobPosition}`}>Feedback</Link>
                    </Button>
                )}
            </div>
        </li>
    )
}

export default InterviewItemCard
