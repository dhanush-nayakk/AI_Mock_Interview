"use client"
import { Button } from '@/components/ui/button';
import { db } from '@/utils/db';
import { MockInterview } from '@/utils/schema';
import { eq } from 'drizzle-orm';
import { Lightbulb, Video } from 'lucide-react';
import Link from 'next/link';
import React, { use, useEffect, useState } from 'react'
import Webcam from "react-webcam";
import { BackLink, PageHeading } from '@/components/Brand';
import { yearsLabel } from '@/lib/interview';

const Interview = ({ params }) => {
    const { interviewId } = use(params)
    const [interviewData, setInterviewData] = useState();
    const [webCamEnabled, setWebCamEnabled] = useState(false)
    const [camError, setCamError] = useState(false)

    useEffect(() => {
        db.select().from(MockInterview)
            .where(eq(MockInterview.mockId, interviewId))
            .then((result) => setInterviewData(result[0]))
    }, [interviewId])

    return (
        <>
            <PageHeading
                title='Before you start'
                back={<BackLink href='/dashboard'>All interviews</BackLink>}
            >
                <p>Read the brief and check your camera. Your answers are saved as text, and video is never recorded. The browser asks for your microphone when you record your first answer.</p>
            </PageHeading>

            <div className='grid items-start gap-10 md:grid-cols-2 lg:gap-14'>
                <div className='space-y-8'>
                    <article className='index-card' aria-label='Interview brief'>
                        <div className='index-card-head'>
                            {interviewData
                                ? <h2 className='truncate font-display text-2xl font-semibold'>{interviewData.jobPosition}</h2>
                                : <div className='h-6 w-48 animate-pulse rounded-sm bg-secondary' />}
                        </div>
                        <dl className='index-card-body grid grid-cols-[7.5rem_1fr]'>
                            <dt className='text-graphite'>Stack</dt>
                            <dd className='line-clamp-6 min-w-0 break-words'>{interviewData?.jobDesc ?? ' '}</dd>
                            <dt className='text-graphite'>Experience</dt>
                            <dd>{interviewData ? yearsLabel(interviewData.jobExperience) : ' '}</dd>
                        </dl>
                    </article>

                    {process.env.NEXT_PUBLIC_INFORMATION && (
                        <aside className='flex gap-3 border-l-2 border-ink pl-4 text-[0.95rem] leading-relaxed'>
                            <Lightbulb className='mt-0.5 size-5 shrink-0' aria-hidden='true' />
                            <p>{process.env.NEXT_PUBLIC_INFORMATION}</p>
                        </aside>
                    )}
                </div>

                <div>
                    <div className='relative aspect-[4/3] overflow-hidden rounded-[3px] bg-ink'>
                        {webCamEnabled ? (
                            <Webcam
                                audio={false}
                                mirrored
                                onUserMediaError={() => { setWebCamEnabled(false); setCamError(true) }}
                                className='size-full object-cover'
                            />
                        ) : (
                            <div className='flex size-full flex-col items-center justify-center gap-3 px-6 text-center text-white/70'>
                                <Video className='size-10' aria-hidden='true' />
                                <p className='max-w-[32ch] text-sm'>
                                    {camError
                                        ? 'Camera blocked. Allow camera access in your browser’s address bar, then try again.'
                                        : 'Camera is off'}
                                </p>
                            </div>
                        )}
                    </div>
                    {!webCamEnabled && (
                        <Button variant='outline' className='mt-4 w-full bg-paper' onClick={() => { setCamError(false); setWebCamEnabled(true) }}>
                            Turn on camera
                        </Button>
                    )}
                </div>
            </div>

            <div className='mt-12 flex border-t md:justify-end border-border pt-6'>
                <Button asChild size='lg' className='w-full md:w-auto'>
                    <Link href={'/dashboard/interview/' + interviewId + '/start'}>Start interview</Link>
                </Button>
            </div>
        </>
    )
}

export default Interview
