"use client"
import { Button } from '@/components/ui/button'
import React, { useEffect, useRef, useState } from 'react'
import Webcam from 'react-webcam'
import useSpeechToText from 'react-hook-speech-to-text';
import { LoaderCircle, Mic, Square, VideoOff } from 'lucide-react'
import { toast } from 'sonner'
import { chatSession } from '@/utils/GeminiAIModel'
import { db } from '@/utils/db'
import { UserAnswer } from '@/utils/schema'
import { useUser } from '@clerk/nextjs'
import moment from 'moment'

const MIN_ANSWER_LENGTH = 10
const clock = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

const RecordAnswerSection = ({ mockInterviewQuestion, activeQuestionIndex, interviewData, answered, onSaved, onBusyChange }) => {
    const { user } = useUser()
    const [saving, setSaving] = useState(false)
    const [camOff, setCamOff] = useState(false)
    const {
        error,
        interimResult,
        isRecording,
        results,
        startSpeechToText,
        stopSpeechToText,
        setResults
    } = useSpeechToText({
        continuous: true,
        useLegacyResults: false
    });

    // results holds every final phrase so far; join them rather than appending repeatedly
    const transcript = [results.map((r) => r?.transcript).join(' '), interimResult]
        .filter(Boolean).join(' ').trim()
    const transcriptRef = useRef('')
    transcriptRef.current = transcript

    const [seconds, setSeconds] = useState(0)
    useEffect(() => {
        if (!isRecording) return
        const startedAt = Date.now()
        setSeconds(0)
        const id = setInterval(() => setSeconds(Math.floor((Date.now() - startedAt) / 1000)), 250)
        return () => clearInterval(id)
    }, [isRecording])

    const busy = isRecording || saving
    useEffect(() => { onBusyChange?.(busy) }, [busy, onBusyChange])

    // fresh transcript for every question
    useEffect(() => {
        if (isRecording) stopSpeechToText()
        setResults([])
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [activeQuestionIndex])

    const saveAnswer = async (answer) => {
        if (answer.length < MIN_ANSWER_LENGTH) {
            toast("We didn't catch enough of that. Record your answer again.")
            setResults([])
            setSaving(false)
            return
        }
        const current = mockInterviewQuestion[activeQuestionIndex]
        setSaving(true)
        try {
            const feedbackPrompt = `Question: ${current?.question}, User Answer: ${answer}. Based on the question and the user's answer, give a rating out of 10 and feedback on areas of improvement, if any, in 3 to 5 lines. Respond in JSON format with a "rating" field and a "feedback" field.`;
            const result = await chatSession.sendMessage(feedbackPrompt)
            const JsonFeedbackResp = JSON.parse(result.response.text().replace(/```json|```/g, '').trim())

            await db.insert(UserAnswer).values({
                mockIdRef: interviewData?.mockId,
                question: current?.question,
                correctAns: current?.answer,
                userAns: answer,
                feedback: JsonFeedbackResp?.feedback,
                rating: String(JsonFeedbackResp?.rating ?? ''),
                userEmail: user?.primaryEmailAddress?.emailAddress,
                createdAt: moment().format('DD-MM-YYYY')
            })

            toast('Answer saved')
            onSaved?.(activeQuestionIndex)
            setResults([])
        } catch (err) {
            console.error(err)
            toast("Couldn't save that answer. Record it again.")
        } finally {
            setSaving(false)
        }
    }

    const toggleRecording = () => {
        if (isRecording) {
            stopSpeechToText()
            setSaving(true)
            // give the recogniser a moment to deliver its last phrase
            setTimeout(() => saveAnswer(transcriptRef.current), 600)
        } else {
            setResults([])
            startSpeechToText()
        }
    }

    const unsupported = Boolean(error)

    return (
        <section aria-label='Your answer' className='flex flex-col gap-5'>
            {unsupported ? (
                <p className='border-l-2 border-rule-red pl-4 text-sm leading-relaxed'>
                    Speech recognition isn&apos;t available in this browser. Open this page in Chrome or Edge to record answers.
                </p>
            ) : (
                <Button
                    size='lg'
                    disabled={saving || !interviewData}
                    onClick={toggleRecording}
                    className={`w-full ${isRecording ? 'bg-rule-red hover:bg-rule-red/90' : ''}`}
                >
                    {saving ? (
                        <><LoaderCircle className='animate-spin' aria-hidden='true' />Saving and marking your answer…</>
                    ) : isRecording ? (
                        <><Square className='fill-current' aria-hidden='true' />Stop and save answer<span className='tabular-nums' role='timer'>{clock(seconds)}</span></>
                    ) : (
                        <><Mic aria-hidden='true' />{answered ? 'Record again' : 'Record answer'}</>
                    )}
                </Button>
            )}

            <div aria-live='polite'>
                <p className='mb-1.5 text-sm font-semibold'>What we heard</p>
                <p className={`min-h-24 rounded-[3px] border border-border bg-paper p-4 text-[0.95rem] leading-relaxed ${transcript ? '' : 'text-graphite'}`}>
                    {transcript || (isRecording
                        ? 'Listening…'
                        : answered
                            ? 'Answer saved. Move to the next question, or record again to replace it.'
                            : 'Your words appear here as you speak. One to two minutes is a good length.')}
                </p>
            </div>

            <div className='relative aspect-[4/3] lg:order-first overflow-hidden rounded-[3px] bg-ink'>
                {camOff ? (
                    <div className='flex size-full flex-col items-center justify-center gap-2 text-sm text-white/70'>
                        <VideoOff className='size-8' aria-hidden='true' />
                        Camera off
                    </div>
                ) : (
                    <Webcam
                        audio={false}
                        mirrored
                        onUserMediaError={() => setCamOff(true)}
                        className='size-full object-cover'
                    />
                )}
                {isRecording && (
                    <div className='absolute top-3 left-3 flex items-center gap-2 rounded-full bg-ink/80 px-3 py-1 text-xs font-semibold text-white'>
                        <span className='tally-light size-2.5 rounded-full bg-rule-red' aria-hidden='true' />
                        Recording
                    </div>
                )}
            </div>
        </section>
    )
}

export default RecordAnswerSection
