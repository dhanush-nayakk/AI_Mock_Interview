import { Button } from '@/components/ui/button'
import Link from 'next/link'
import React from 'react'

const years = (n) => `${n} ${Number(n) === 1 ? 'year' : 'years'}`

const InterviewItemCard = ({ interview }) => {
    const base = '/dashboard/interview/' + interview?.mockId

    return (
        <li className='flex flex-col gap-3 border-b border-border py-5 sm:flex-row sm:items-center sm:justify-between sm:gap-6'>
            <div className='min-w-0'>
                <p className='truncate font-display text-xl font-semibold'>{interview?.jobPosition}</p>
                <p className='text-sm text-graphite'>
                    {years(interview?.jobExperience)} experience, created {interview?.createdAt}
                </p>
            </div>
            <div className='flex shrink-0 gap-2'>
                <Button asChild size='sm' variant='outline' className='bg-paper'>
                    <Link href={base + '/feedback'}>Feedback</Link>
                </Button>
                <Button asChild size='sm'>
                    <Link href={base}>Practice</Link>
                </Button>
            </div>
        </li>
    )
}

export default InterviewItemCard
