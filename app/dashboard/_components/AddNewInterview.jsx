"use client"
import React, { useState } from 'react'
import { v4 as uuidv4 } from 'uuid';
import { Button } from '@/components/ui/button'
import { chatSession } from '@/utils/GeminiAIModel'
import { LoaderCircle } from 'lucide-react'
import { db } from '@/utils/db'
import { MockInterview } from '@/utils/schema'
import { useUser } from '@clerk/nextjs';
import moment from 'moment/moment';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

const QUESTION_COUNT = process.env.NEXT_PUBLIC_INTERVIEW_QUESTION_COUNT || 5

const AddNewInterview = () => {
    const [jobPosition, setJobPosition] = useState('');
    const [jobDesc, setJobDesc] = useState('');
    const [jobExperience, setJobExperience] = useState('');
    const [loading, setLoading] = useState(false);
    const { user } = useUser();
    const router = useRouter()

    const onSubmit = async (e) => {
        e.preventDefault();
        setLoading(true)

        const InputPrompt = "Job position: " + jobPosition + ", Job Description: " + jobDesc + ", Years of Experience: " + jobExperience + ". Depending on the job position, job description and years of experience, give me " + QUESTION_COUNT + " interview questions along with answers in JSON format. Give us question and answer fields in JSON."

        try {
            const result = await chatSession.sendMessage(InputPrompt)
            const MockJsonResp = result.response.text().replace(/```json|```/g, '').trim()
            // fail early if the model didn't return usable JSON
            JSON.parse(MockJsonResp)

            const resp = await db.insert(MockInterview)
                .values({
                    mockId: uuidv4(),
                    jsonMockResp: MockJsonResp,
                    jobPosition: jobPosition,
                    jobDesc: jobDesc,
                    jobExperience: jobExperience,
                    createdBy: user?.primaryEmailAddress?.emailAddress,
                    createdAt: moment().format('DD-MM-YYYY')
                }).returning({ mockId: MockInterview.mockId })

            router.push('/dashboard/interview/' + resp[0].mockId)
        } catch (err) {
            console.error(err)
            toast("Couldn't write questions for this role. Check the details and try again.")
            setLoading(false)
        }
    }

    return (
        <section aria-labelledby='new-interview'>
            <form onSubmit={onSubmit} className='index-card index-card-lg'>
                <div className='index-card-head'>
                    <h2 id='new-interview' className='font-display text-2xl font-semibold'>New interview</h2>
                </div>

                <fieldset disabled={loading} className='index-card-body index-card-fields disabled:opacity-60'>
                    <label htmlFor='job-position'>Job title</label>
                    <input id='job-position' placeholder='Full stack developer' required autoComplete='organization-title'
                        value={jobPosition}
                        onChange={(e) => setJobPosition(e.target.value)}
                    />
                    <label htmlFor='job-exp'>Years of experience</label>
                    <input id='job-exp' placeholder='3' type='number' inputMode='numeric' min='0' max='50' required
                        value={jobExperience}
                        onChange={(e) => setJobExperience(e.target.value)}
                    />
                    <label htmlFor='job-desc'>Tech stack or job ad</label>
                    <textarea id='job-desc' placeholder='React, Node.js, PostgreSQL. Or paste the whole ad.' required rows={3}
                        value={jobDesc}
                        onChange={(e) => setJobDesc(e.target.value)}
                    />
                </fieldset>

                <div className='rounded-b-[3px] bg-paper px-6 pt-5 pb-6'>
                    <Button type='submit' size='lg' disabled={loading} className='w-full'>
                        {loading
                            ? <><LoaderCircle className='animate-spin' aria-hidden='true' />Writing your questions…</>
                            : 'Create interview'}
                    </Button>
                    <p className='mt-3 text-sm text-graphite' aria-live='polite'>
                        {loading
                            ? 'Keep this page open. Your interview opens when the questions are ready.'
                            : `You'll get ${QUESTION_COUNT} questions, each with a model answer to compare against later.`}
                    </p>
                </div>
            </form>
        </section>
    )
}

export default AddNewInterview
