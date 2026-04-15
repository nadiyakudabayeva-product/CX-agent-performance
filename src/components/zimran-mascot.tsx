import { cn } from '@/lib/utils'

type MascotProps = {
  className?: string
  /** Pixel width/height; viewBox stays 120×120 */
  size?: number
}

/** Friendly jagged blob + dashed “selection” frame — Zimran meetup style */
export function ZimranMascot({ className, size = 120 }: MascotProps) {
  return (
    <div
      className={cn('relative inline-flex shrink-0', className)}
      aria-hidden
    >
      <MascotSvg size={size} withShadow />
    </div>
  )
}

/** Compact mascot for agent rows / inline labels (same art, smaller) */
export function ZimranMascotInline({ className, size = 26 }: MascotProps) {
  return (
    <span
      className={cn('inline-flex shrink-0 align-middle', className)}
      aria-hidden
    >
      <MascotSvg size={size} />
    </span>
  )
}

function MascotSvg({
  size,
  withShadow,
}: {
  size: number
  withShadow?: boolean
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn(withShadow && 'drop-shadow-[0_0_24px_rgba(168,85,247,0.35)]')}
    >
      <rect
        x="4"
        y="4"
        width="112"
        height="112"
        rx="4"
        stroke="var(--color-primary)"
        strokeWidth="2"
        strokeDasharray="6 5"
        fill="none"
        opacity="0.85"
      />
      <rect
        x="100"
        y="8"
        width="10"
        height="10"
        fill="var(--color-primary)"
        rx="1"
      />
      <path
        d="M58 22 L72 28 L88 24 L96 38 L110 44 L104 60 L112 76 L98 86 L92 102 L76 98 L60 108 L46 96 L30 100 L24 84 L12 72 L18 56 L14 40 L28 32 L36 18 L52 20 Z"
        fill="var(--color-primary)"
      />
      <circle cx="48" cy="52" r="9" fill="white" />
      <circle cx="76" cy="52" r="9" fill="white" />
      <circle cx="48" cy="52" r="3.5" fill="#0a0a0b" />
      <circle cx="76" cy="52" r="3.5" fill="#0a0a0b" />
      <path
        d="M52 72 Q62 80 72 72"
        stroke="#0a0a0b"
        strokeWidth="2.5"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  )
}
