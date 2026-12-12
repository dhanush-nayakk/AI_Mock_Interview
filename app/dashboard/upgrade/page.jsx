import React from 'react';
import plans from '@/utils/plans';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Check } from 'lucide-react';
import { PageHeading } from '@/components/Brand';

const CHECKOUT_URL = 'https://buy.stripe.com/test_00waEW52m6SyfcT37lfYY00'

const PricingCards = () => {
  return (
    <>
      <PageHeading title='Plans'>
        <p>Start free. Upgrade when you&apos;re practising for several roles at once.</p>
      </PageHeading>

      <div className='grid items-start gap-10 md:grid-cols-2 xl:gap-16'>
        {plans.map((plan) => {
          const premium = plan.cost > 0
          return (
            <section
              key={plan.id}
              aria-labelledby={`plan-${plan.id}`}
              className={premium ? 'index-card' : 'rounded-[3px] border border-border'}
            >
              <div className={premium ? 'index-card-head justify-between' : 'flex h-[3.75rem] items-end justify-between border-b-2 border-border px-6 pb-[0.55rem]'}>
                <h2 id={`plan-${plan.id}`} className='font-display text-2xl font-semibold'>{plan.name}</h2>
                <p className='font-display text-2xl tabular-nums'>
                  {premium ? `₹${plan.cost}` : 'Free'}
                </p>
              </div>
              <ul className={premium ? 'index-card-body' : 'px-6 pb-8 leading-8'}>
                {plan.offering.map((item) => (
                  <li key={item.value} className='flex items-center gap-2.5'>
                    <Check className='size-4 shrink-0 text-graphite' aria-hidden='true' />
                    {item.value}
                  </li>
                ))}
              </ul>
              <div className='px-6 pb-6'>
                {premium ? (
                  <Button asChild size='lg' className='w-full'>
                    <a href={CHECKOUT_URL}>Upgrade to Premium</a>
                  </Button>
                ) : (
                  <Button asChild size='lg' variant='outline' className='w-full bg-paper'>
                    <Link href='/dashboard'>Continue with Free</Link>
                  </Button>
                )}
              </div>
            </section>
          )
        })}
      </div>
    </>
  );
};

export default PricingCards;
