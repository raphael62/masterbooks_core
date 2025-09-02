import * as Icons from 'lucide-react'
import type { SVGProps } from 'react'

// Accept any string to avoid massive union-type errors
export function Icon({ iconName, ...props }: { iconName: string } & SVGProps<SVGSVGElement>) {
  const Cmp = (Icons as any)[iconName] as React.ComponentType<SVGProps<SVGSVGElement>>
  if (!Cmp) return null
  return <Cmp {...props} />
}

