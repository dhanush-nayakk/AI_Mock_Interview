import React from 'react';
import { PageHeading } from '@/components/Brand';

const features = [
  {
    title: 'Questions for your role',
    description: 'Every interview is written from the job title, stack and experience you enter, so a junior frontend role and a senior data engineer get different questions.',
  },
  {
    title: 'Answer by speaking',
    description: 'Your answers are transcribed as you talk, the way a real interview works. Questions can be read aloud to you.',
  },
  {
    title: 'Feedback on every answer',
    description: 'A rating out of 10, a few lines on what to improve, and a model answer to compare against.',
  },
  {
    title: 'Practise as often as you like',
    description: 'Retake any interview. Your latest attempt at each question is the one that counts towards the score.',
  },
  {
    title: 'Private to you',
    description: 'You sign in to use it, and only you can see your interviews and answers. Video from your camera is never saved.',
  },
];

const FeatureCards = () => {
  return (
    <>
      <PageHeading title="What's included">
        <p>Everything you need to rehearse an interview on your own, before doing it for real.</p>
      </PageHeading>

      <dl className='grid gap-x-12 md:grid-cols-2 xl:grid-cols-3'>
        {features.map((feature) => (
          <div key={feature.title} className='border-t border-border py-6'>
            <dt className='font-display text-xl font-semibold'>{feature.title}</dt>
            <dd className='mt-1.5 max-w-[52ch] leading-relaxed text-graphite'>{feature.description}</dd>
          </div>
        ))}
      </dl>
    </>
  );
};

export default FeatureCards;
