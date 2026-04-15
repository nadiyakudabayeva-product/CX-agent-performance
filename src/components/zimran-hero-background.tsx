/** Subtle low-poly style triangles behind content */

export function ZimranHeroBackground() {
  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden"
      aria-hidden
    >
      <svg
        className="absolute inset-0 h-full w-full opacity-[0.12]"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <linearGradient id="zg1" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="oklch(0.45 0.15 300)" />
            <stop offset="100%" stopColor="oklch(0.2 0.05 280)" />
          </linearGradient>
        </defs>
        <polygon
          points="0,0 45,100 0,100"
          fill="url(#zg1)"
        />
        <polygon
          points="100,0 100,60 40,0"
          fill="oklch(0.22 0.06 300)"
        />
        <polygon
          points="100,100 60,100 100,40"
          fill="oklch(0.18 0.04 285)"
        />
        <polygon
          points="0,35 55,0 0,0"
          fill="oklch(0.2 0.05 300)"
        />
      </svg>
    </div>
  )
}
