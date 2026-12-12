import { CardGlyph } from '@/components/Brand';

const sampleCards = [
  { n: 3, q: 'Walk me through how you would find a memory leak in a React app.', tilt: 'rotate-[3deg] translate-x-10 translate-y-6' },
  { n: 2, q: 'Tell me about a time you disagreed with a technical decision.', tilt: '-rotate-[2.5deg] -translate-x-4 translate-y-2' },
  { n: 1, q: 'How would you design the API for a shared shopping list?', tilt: 'rotate-[0.8deg]' },
];

export default function AuthShell({ children }) {
  return (
    <div className='grid min-h-dvh bg-desk lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]'>
      <section className='relative flex flex-col justify-between gap-10 overflow-hidden border-b border-border px-6 py-8 sm:px-10 lg:sticky lg:top-0 lg:h-dvh lg:border-r lg:border-b-0 lg:px-14 lg:py-12'>
        <div className='flex items-center gap-2.5'>
          <CardGlyph />
          <span className='font-display text-[1.35rem] font-semibold leading-none tracking-tight'>Interview Mocker</span>
        </div>

        <div className='mt-10 lg:mt-0'>
          <h1 className='max-w-[16ch] font-display text-[2.4rem] leading-[1.05] font-semibold tracking-tight sm:text-5xl xl:text-6xl'>
            Rehearse your next interview out loud.
          </h1>
          <p className='mt-4 max-w-[46ch] text-[1.05rem] leading-relaxed text-graphite'>
            Questions written for the role you want. Answer by speaking, then read feedback on every answer.
          </p>
        </div>

        {/* a small pile of cue cards */}
        <div className='relative mb-8 hidden h-52 max-w-md lg:block' aria-hidden='true'>
          {sampleCards.map((c) => (
            <div key={c.n} className={`index-card absolute inset-x-0 top-0 ${c.tilt}`}>
              <div className='index-card-head'>
                <span className='font-display text-graphite tabular-nums'>{c.n}/5</span>
              </div>
              <p className='index-card-body font-display text-lg font-medium'>{c.q}</p>
            </div>
          ))}
        </div>
      </section>

      <main className='flex items-center justify-center px-4 py-12'>
        {children}
      </main>
    </div>
  );
}
