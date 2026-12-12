import React from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { PageHeading } from '@/components/Brand';

const steps = [
  {
    title: 'Describe the role',
    description: 'Enter the job title, the tech stack or job description, and your years of experience. Questions and model answers are written for exactly that.',
  },
  {
    title: 'Check your camera',
    description: 'Seeing yourself helps you practise eye contact and pace. The camera is optional, and video is never saved.',
  },
  {
    title: 'Answer out loud',
    description: 'Press record and speak as you would in the room. Your words are transcribed as you go, and you can read each question aloud first.',
  },
  {
    title: 'Read your feedback',
    description: 'Each answer gets a rating out of 10 and a few lines on what to improve, next to a model answer. Practise again whenever you like.',
  },
];

const HowItWorksSection = () => {
  return (
    <>
      <PageHeading title='How it works'>
        <p>Four steps from a job ad to feedback on your answers. A full interview takes about fifteen minutes.</p>
      </PageHeading>

      <ol className='grid gap-x-10 xl:grid-cols-4'>
        {steps.map((step, index) => (
          <li key={step.title} className='grid grid-cols-[3.5rem_1fr] gap-x-4 border-t border-border py-7 md:grid-cols-[5rem_1fr] xl:grid-cols-1 xl:gap-y-4 xl:border-t-2 xl:border-ink'>
            <span className='font-display text-5xl leading-none font-semibold text-rule-red tabular-nums md:text-6xl' aria-hidden='true'>
              {index + 1}
            </span>
            <div>
              <h2 className='font-display text-2xl font-semibold'>
                <span className='sr-only'>Step {index + 1}: </span>{step.title}
              </h2>
              <p className='mt-2 max-w-[60ch] leading-relaxed text-graphite'>{step.description}</p>
            </div>
          </li>
        ))}
      </ol>

      <div className='mt-4 border-t border-border pt-8'>
        <Button asChild size='lg'>
          <Link href='/dashboard'>Create an interview</Link>
        </Button>
      </div>
    </>
  );
};

export default HowItWorksSection;
