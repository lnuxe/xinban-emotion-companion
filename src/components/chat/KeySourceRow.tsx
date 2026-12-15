import { useMemo } from 'react'
import { Icon } from '@/components/ui/icon'
import { resolveKeySource, type KeySourceKind } from '@/lib/key-source'
import type { AppSettings } from '@/lib/types'

const ICON_BY_KIND: Record<KeySourceKind, string> = {
  // 未配置不报警：演示引擎本来就是可用状态，这里只是让人知道「现在没接真模型」
  none: 'alert',
  local: 'key',
  proxy: 'shieldcheck',
}

/**
 * 「当前生效的 Key 来源」一行。
 * 不做卡片、不加边框：它是对上面「接口地址 / API Key」两栏的注解，
 * 视觉上必须弱于主按钮，否则用户会以为这里也能点。
 */
export function KeySourceRow({
  apiKey,
  baseUrl,
  sessionOnlyKey,
}: Pick<AppSettings, 'apiKey' | 'baseUrl' | 'sessionOnlyKey'>) {
  const source = useMemo(
    () => resolveKeySource({ apiKey, baseUrl, sessionOnlyKey }),
    [apiKey, baseUrl, sessionOnlyKey],
  )

  const aria =
    '当前生效的 Key 来源：' +
    source.label +
    (source.masked ? '，掩码 ' + source.masked : '') +
    (source.note ? '。' + source.note : '')

  return (
    <div
      role="note"
      aria-label={aria}
      className="flex items-start gap-1.5 pl-1 text-[11px] leading-relaxed text-ink-400"
    >
      <Icon name={ICON_BY_KIND[source.kind]} className="mt-0.5 h-3.5 w-3.5 shrink-0" />
      <p className="min-w-0 break-words">
        <span className="font-medium text-ink-500 dark:text-ink-300">Key 来源</span>
        <span className="mx-1 text-ink-300 dark:text-ink-500">·</span>
        <span className="text-ink-500 dark:text-ink-300">{source.label}</span>
        {source.masked ? (
          <span className="ml-1.5 whitespace-nowrap font-mono text-ink-400">{source.masked}</span>
        ) : null}
        {source.note ? <span className="mt-0.5 block text-ink-400">{source.note}</span> : null}
      </p>
    </div>
  )
}
