"use client"
import React, { useState } from 'react'
import { v4 as uuidv4 } from 'uuid';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { chatSession } from '@/utils/GeminiAIModel'
import { LoaderCircle, Plus } from 'lucide-react'
import { db } from '@/utils/db'
import { MockInterview } from '@/utils/schema'
import { useUser } from '@clerk/nextjs';
import moment from 'moment/moment';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

const QUESTION_COUNT = process.env.NEXT_PUBLIC_INTERVIEW_QUESTION_COUNT || 5

const AddNewInterview = () => {
    const [open, setOpen] = useState(false)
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

            setOpen(false);
            router.push('/dashboard/interview/' + resp[0].mockId)
        } catch (err) {
            console.error(err)
            toast("Couldn't write questions for this role. Check the details and try again.")
            setLoading(false)
        }
    }

    return (
        <section aria-labelledby='new-interview'>
            <button
                type='button'
                onClick={() => setOpen(true)}
                className='index-card group block w-full text-left transition-transform duration-200 hover:-translate-y-1 hover:-rotate-[0.6deg] focus-visible:-translate-y-1'
            >
                <span className='index-card-head justify-between'>
                    <span id='new-interview' className='font-display text-2xl font-semibold'>
                        New interview
                    </span>
                    <span className='grid size-9 place-items-center rounded-full bg-ink text-white transition-transform group-hover:rotate-90'>
                        <Plus className='size-5' aria-hidden='true' />
                    </span>
                </span>
                <span className='index-card-body block text-graphite'>
                    <span className='block'><span className='text-ink'>Role</span> &nbsp;e.g. Frontend developer</span>
                    <span className='block'><span className='text-ink'>Stack</span> &nbsp;e.g. React, TypeScript, GraphQL</span>
                    <span className='block'><span className='text-ink'>Experience</span> &nbsp;e.g. 3 years</span>
                    <span className='block'>&nbsp;</span>
                    <span className='block text-sm'>Takes about a minute. You&apos;ll get {QUESTION_COUNT} questions.</span>
                </span>
            </button>

            <Dialog open={open} onOpenChange={(v) => !loading && setOpen(v)}>
                <DialogContent className='max-w-xl gap-0 rounded-[3px] border-0 border-t-2 border-t-rule-red p-0 sm:max-w-xl'>
                    <DialogHeader className='px-6 pt-6 pb-4 sm:px-8 sm:pt-8'>
                        <DialogTitle className='font-display text-[1.75rem] leading-tight font-semibold'>
                            What are you interviewing for?
                        </DialogTitle>
                        <DialogDescription className='text-[0.95rem]'>
                            We&apos;ll write {QUESTION_COUNT} questions and model answers based on these details.
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={onSubmit} className='px-6 pb-6 sm:px-8 sm:pb-8'>
                        <fieldset disabled={loading} className='space-y-5'>
                            <div className='space-y-1.5'>
                                <label htmlFor='job-position' className='text-sm font-semibold'>Job title</label>
                                <Input id='job-position' placeholder='Full stack developer' required
                                    value={jobPosition}
                                    onChange={(e) => setJobPosition(e.target.value)}
                                    className='h-10 bg-paper'
                                />
                            </div>
                            <div className='space-y-1.5'>
                                <label htmlFor='job-desc' className='text-sm font-semibold'>Tech stack or job description</label>
                                <Textarea id='job-desc' placeholder='React, Node.js, PostgreSQL, AWS' required
                                    value={jobDesc}
                                    onChange={(e) => setJobDesc(e.target.value)}
                                    className='min-h-24 bg-paper'
                                />
                                <p className='text-xs text-graphite'>A short list is enough. Pasting the full job ad works too.</p>
                            </div>
                            <div className='space-y-1.5'>
                                <label htmlFor='job-exp' className='text-sm font-semibold'>Years of experience</label>
                                <Input id='job-exp' placeholder='3' type='number' min='0' max='50' required
                                    value={jobExperience}
                                    onChange={(e) => setJobExperience(e.target.value)}
                                    className='h-10 w-28 bg-paper'
                                />
                            </div>
                        </fieldset>

                        <div className='mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end'>
                            <Button type='button' variant='ghost' disabled={loading} onClick={() => setOpen(false)}>
                                Cancel
                            </Button>
                            <Button type='submit' size='lg' disabled={loading}>
                                {loading
                                    ? <><LoaderCircle className='animate-spin' aria-hidden='true' />Writing your questions…</>
                                    : 'Create interview'}
                            </Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>
        </section>
    )
}

export default AddNewInterview
