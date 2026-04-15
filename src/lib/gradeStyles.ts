import type { PerformanceGrade } from '@/lib/grade'

/** Tailwind classes for grade semantics (green / amber / red). */
export function gradeBadgeClass(grade: PerformanceGrade): string {
  switch (grade) {
    case 'A':
      return 'border-grade-a/50 bg-grade-a/15 text-grade-a ring-1 ring-grade-a/30'
    case 'B':
      return 'border-grade-b/50 bg-grade-b/15 text-grade-b ring-1 ring-grade-b/30'
    case 'C':
      return 'border-grade-c/50 bg-grade-c/15 text-grade-c ring-1 ring-grade-c/30'
    default:
      return ''
  }
}

export function gradeRowTintClass(grade: PerformanceGrade): string {
  switch (grade) {
    case 'A':
      return 'bg-grade-a/[0.07] border-l-4 border-l-grade-a'
    case 'B':
      return 'bg-grade-b/[0.07] border-l-4 border-l-grade-b'
    case 'C':
      return 'bg-grade-c/[0.07] border-l-4 border-l-grade-c'
    default:
      return ''
  }
}

/** Hex for Recharts — matches theme tokens. */
export function gradeHex(grade: PerformanceGrade): string {
  switch (grade) {
    case 'A':
      return '#22c55e'
    case 'B':
      return '#f59e0b'
    case 'C':
      return '#ef4444'
    default:
      return '#a855f7'
  }
}

export function gradeOrder(grade: PerformanceGrade): number {
  switch (grade) {
    case 'A':
      return 0
    case 'B':
      return 1
    case 'C':
      return 2
    default:
      return 9
  }
}
