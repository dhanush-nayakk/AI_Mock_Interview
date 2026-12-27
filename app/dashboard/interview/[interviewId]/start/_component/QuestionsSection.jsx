"use client"
import { Square, Volume2 } from 'lucide-react';
import React, { useEffect, useState } from 'react'

const QuestionsSection = ({ mockInterviewQuestion, activeQuestionIndex }) => {
    const [speaking, setSpeaking] = useState(false)
    const question = mockInterviewQuestion?.[activeQuestionIndex]?.question
    const remaining = mockInterviewQuestion ? mockInterviewQuestion.length - activeQuestionIndex - 1 : 0
    const [canSpeak, setCanSpeak] = useState(false)
    // checked after mount so server and client render the same markup
    useEffect(() => setCanSpeak('speechSynthesis' in window), [])

    // stop reading when the question changes or the page closes
    useEffect(() => {
        if (canSpeak) window.speechSynthesis.cancel()
        setSpeaking(false)
        return () => canSpeak && window.speechSynthesis.cancel()
    }, [activeQuestionIndex, canSpeak])

    const toggleSpeech = () => {
        if (speaking) {
            window.speechSynthesis.cancel()
            setSpeaking(false)
            return
        }
        const speech = new SpeechSynthesisUtterance(question)
        speech.onend = () => setSpeaking(false)
        speech.onerror = () => setSpeaking(false)
        window.speechSynthesis.speak(speech)
        setSpeaking(true)
    }

    if (!mockInterviewQuestion) {
        return <div className='index-card index-card-lg min-h-[22rem] animate-pulse' aria-hidden='true' />
    }

    return (
        <section aria-label='Current question'>
            <div className='card-stack pr-3 pb-3'>
                {/* cards still to come, peeking out from underneath */}
                {remaining >= 2 && (
                    <div className='card-stack-sheet' style={{ transform: 'translate(12px, 12px) rotate(1.4deg)' }} aria-hidden='true' />
                )}
                {remaining >= 1 && (
                    <div className='card-stack-sheet' style={{ transform: 'translate(6px, 6px) rotate(-0.8deg)' }} aria-hidden='true' />
                )}

                <article key={activeQuestionIndex} className='index-card index-card-lg card-enter min-h-[17rem] lg:min-h-[22rem]'>
                    <div className='index-card-head justify-end'>
                        {canSpeak && (
                            <button
                                type='button'
                                onClick={toggleSpeech}
                                aria-pressed={speaking}
                                className='inline-flex items-center gap-2 rounded-md px-2 py-1 text-sm text-graphite hover:bg-secondary hover:text-ink'
                            >
                                {speaking
                                    ? <><Square className='size-3.5 fill-current' aria-hidden='true' />Stop reading</>
                                    : <><Volume2 className='size-4' aria-hidden='true' />Read aloud</>}
                            </button>
                        )}
                    </div>
                    <div className='index-card-body'>
                        <p className='font-display text-[1.4rem] font-medium md:text-[1.8rem] 2xl:text-[2.1rem]'>
                            {question}
                        </p>
                    </div>
                </article>
            </div>

            {process.env.NEXT_PUBLIC_QUESTION_NOTE && (
                <p className='mt-8 hidden max-w-[60ch] text-sm lg:block leading-relaxed text-graphite'>
                    {process.env.NEXT_PUBLIC_QUESTION_NOTE}
                </p>
            )}
        </section>
    )
}

export default QuestionsSection
