import { Switch } from '@/components/ui/switch'

/** 设置页的开关行：标题 + 一句解释 + 右侧开关。拆出来是为了让 SettingsDialog 守住 250 行上限 */
export function ToggleRow({
  title,
  desc,
  checked,
  onChange,
}: {
  title: string
  desc: string
  checked: boolean
  onChange: (v: boolean) => void
}) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <p className="text-[12.5px] font-semibold text-ink-700 dark:text-ink-100">{title}</p>
        <p className="mt-0.5 text-[10.5px] leading-relaxed text-ink-400">{desc}</p>
      </div>
      <Switch checked={checked} onCheckedChange={onChange} aria-label={title} className="mt-1" />
    </div>
  )
}
