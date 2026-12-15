import { ICONS, type IconName } from '@/lib/icon-registry'

/** 统一渲染入口：`<Icon name="leaf" />`，name 来自 data 层的字符串 key */
export function Icon({
  name,
  className,
  strokeWidth = 1.8,
}: {
  name: string
  className?: string
  strokeWidth?: number
}) {
  const Cmp = ICONS[name as IconName]
  if (!Cmp) return null
  return <Cmp className={className} strokeWidth={strokeWidth} aria-hidden />
}
