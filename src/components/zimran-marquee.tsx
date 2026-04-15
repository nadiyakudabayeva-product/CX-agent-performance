/** Top ticker — Zimran-style repeating strip */

function Squiggle({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 12"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <path
        d="M0 6 Q3 2 6 6 T12 6 T18 6 T24 6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  )
}

const PHRASES = [
  'Zimran Agent Performance',
  'KPIs · Grades · Coaching',
  'Support excellence',
] as const

function MarqueeSegment() {
  return (
    <div className="flex items-center gap-10 pr-10">
      {PHRASES.map((text) => (
        <span key={text} className="inline-flex items-center gap-3">
          <span className="whitespace-nowrap font-medium tracking-wide">
            {text}
          </span>
          <Squiggle className="size-4 shrink-0 opacity-90" />
        </span>
      ))}
    </div>
  )
}

export function ZimranMarquee() {
  return (
    <div className="relative z-20 overflow-hidden border-b border-primary/40 bg-primary py-2.5 text-primary-foreground">
      <div className="zimran-marquee-track flex w-max">
        <MarqueeSegment />
        <MarqueeSegment />
      </div>
    </div>
  )
}
