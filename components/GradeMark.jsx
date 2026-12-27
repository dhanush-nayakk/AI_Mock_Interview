const sizes = {
  sm: 'h-10 w-14 text-lg',
  md: 'h-14 w-[4.75rem] text-2xl',
  lg: 'h-28 w-40 text-5xl',
}

/** A red-pen loop around a grade, like one marked by hand. */
export function GradeMark({ children, size = 'lg' }) {
  return (
    <span className={`relative inline-grid shrink-0 place-items-center font-display font-semibold text-rule-red tabular-nums ${sizes[size]}`}>
      <svg viewBox='0 0 160 112' className='absolute inset-0 size-full' aria-hidden='true' preserveAspectRatio='none'>
        <path
          d='M30 22 C 60 4, 128 6, 148 38 C 164 70, 120 104, 72 104 C 22 104, 4 76, 12 50 C 18 30, 44 16, 92 14'
          fill='none'
          stroke='currentColor'
          strokeWidth={size === 'lg' ? 3 : 2}
          strokeLinecap='round'
          vectorEffect='non-scaling-stroke'
        />
      </svg>
      <span className='relative'>{children}</span>
    </span>
  )
}
