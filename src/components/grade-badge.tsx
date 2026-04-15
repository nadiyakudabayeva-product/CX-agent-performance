import type { PerformanceGrade } from '@/lib/grade'
import { Badge } from '@/components/ui/badge'

const variantMap = {
  A: 'gradeA',
  B: 'gradeB',
  C: 'gradeC',
} as const

export function GradeBadge({
  grade,
  className,
}: {
  grade: PerformanceGrade
  className?: string
}) {
  return (
    <Badge variant={variantMap[grade]} className={className}>
      {grade}
    </Badge>
  )
}
