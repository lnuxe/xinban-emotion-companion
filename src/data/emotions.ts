import type { EmotionKey, EmotionMeta } from '@/lib/types'

export const EMOTIONS: Record<EmotionKey, EmotionMeta> = {
  焦虑: { key: '焦虑', icon: 'waves', load: 72, className: 'bg-amber-500/12 text-amber-700 dark:text-amber-300' },
  低落: { key: '低落', icon: 'rain', load: 78, className: 'bg-sky-500/12 text-sky-700 dark:text-sky-300' },
  愤怒: { key: '愤怒', icon: 'flame', load: 80, className: 'bg-rose-500/12 text-rose-700 dark:text-rose-300' },
  孤独: { key: '孤独', icon: 'moon', load: 70, className: 'bg-indigo-500/12 text-indigo-700 dark:text-indigo-300' },
  疲惫: { key: '疲惫', icon: 'battery', load: 66, className: 'bg-stone-500/12 text-stone-700 dark:text-stone-300' },
  迷茫: { key: '迷茫', icon: 'compass', load: 58, className: 'bg-teal-500/12 text-teal-700 dark:text-teal-300' },
  委屈: { key: '委屈', icon: 'fog', load: 64, className: 'bg-purple-500/12 text-purple-700 dark:text-purple-300' },
  平静: { key: '平静', icon: 'leaf', load: 32, className: 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300' },
  愉悦: { key: '愉悦', icon: 'sparkles', load: 18, className: 'bg-brand-500/12 text-brand-700 dark:text-brand-300' },
}

export const EMOTION_ORDER: EmotionKey[] = ['愉悦', '平静', '迷茫', '疲惫', '孤独', '委屈', '焦虑', '低落', '愤怒']
