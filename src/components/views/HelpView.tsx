import { ArrowRight, ExternalLink, Info } from 'lucide-react'
import { CAMPUS, CARE_PATH } from '@/data/campus'
import { EMERGENCY_NOTE, HOTLINES } from '@/data/hotlines'
import { Icon } from '@/components/ui/icon'
import { Button } from '@/components/ui/button'
import { useApp } from '@/lib/store'

export function HelpView() {
  const setView = useApp((s) => s.setView)

  return (
    <div className="mx-auto w-full max-w-3xl px-3 py-6 break-words sm:px-6 sm:py-8">
      <div className="flex items-center gap-2 text-[11.5px] font-semibold tracking-wide text-brand-600 dark:text-brand-300">
        <Icon name="buoy" className="h-4 w-4" />
        浙江农林大学 · 校园求助路径
      </div>
      <h1 className="mt-2 text-[22px] font-semibold tracking-tight text-ink-900 sm:text-[26px] dark:text-white">
        在浙农林，可以找谁
      </h1>
      <p className="mt-2 text-[13px] leading-relaxed text-ink-500 dark:text-ink-300">
        很多同学卡在「不知道去哪」而不是「不想去」。下面是从最轻到最重的四级顺序，你可以从任何一步开始。
      </p>

      {/* 中心信息卡 */}
      <section className="mt-5 overflow-hidden rounded-2xl border border-[rgb(var(--border))] bg-gradient-to-br from-brand-500/8 via-[rgb(var(--surface))] to-peach-400/8 p-4 sm:mt-6 sm:p-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-500/12 text-brand-600 dark:text-brand-300">
            <Icon name="handshake" className="h-4 w-4" />
          </span>
          <h2 className="text-[15px] font-semibold text-ink-900 dark:text-white">
            {CAMPUS.school}心理健康教育中心
          </h2>
          <span className="rounded-full bg-brand-500/12 px-2 py-0.5 text-[10.5px] font-medium text-brand-700 dark:text-brand-200">
            {CAMPUS.centerOrg}
          </span>
        </div>
        <p className="mt-3 text-[12.5px] leading-relaxed text-ink-600 dark:text-ink-300">{CAMPUS.centerIntro}</p>
        <p className="mt-2 text-[12px] text-ink-500 dark:text-ink-400">
          工作理念：{CAMPUS.motto}。中心设有{CAMPUS.rooms}。
        </p>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--surface))]/70 p-3">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-400">在哪</p>
            <ul className="mt-1.5 space-y-1">
              {CAMPUS.addresses.map((a) => (
                <li key={a.place} className="text-[12.5px] leading-relaxed text-ink-700 dark:text-ink-200">
                  <span className="font-medium">{a.place}</span> · {a.detail}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--surface))]/70 p-3">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-400">怎么联系</p>
            <ul className="mt-1.5 space-y-1.5">
              {CAMPUS.phones.map((p) => (
                <li key={p.number} className="text-[12.5px] leading-tight text-ink-700 dark:text-ink-200">
                  <a
                    href={'tel:' + p.tel}
                    className="inline-flex min-h-10 items-center whitespace-nowrap font-semibold text-brand-700 hover:underline dark:text-brand-300"
                  >
                    {p.number}
                  </a>
                  <span className="ml-1 text-[11px] text-ink-500 dark:text-ink-400">{p.label}</span>
                </li>
              ))}
              <li className="text-[12px] text-ink-500 dark:text-ink-400">
                邮箱 {CAMPUS.email} · 公众号「{CAMPUS.wechat}」
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-4 rounded-xl border border-brand-500/25 bg-brand-500/6 p-3">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-brand-700 dark:text-brand-300">
            预约四步（官方入口）
          </p>
          <ol className="mt-2 space-y-1.5">
            {CAMPUS.booking.map((b, i) => (
              <li key={b.title} className="flex gap-2 text-[12.5px] leading-relaxed text-ink-700 dark:text-ink-200">
                <span className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full bg-brand-500/15 text-[10px] font-bold text-brand-700 dark:text-brand-200">
                  {i + 1}
                </span>
                <span>
                  <span className="font-medium">{b.title}</span>
                  <span className="text-ink-500 dark:text-ink-400"> — {b.detail}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 四级路径 */}
      <section className="mt-6">
        <h2 className="px-1 text-[13px] font-semibold text-ink-700 dark:text-ink-200">四级求助顺序</h2>
        <ol className="mt-2.5 space-y-2">
          {CARE_PATH.map((c) => (
            <li
              key={c.step}
              className="flex gap-3 rounded-2xl border border-[rgb(var(--border))] bg-[rgb(var(--surface))]/80 p-3.5"
            >
              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-ink-900 text-[11px] font-bold text-white dark:bg-white dark:text-ink-900">
                {c.step}
              </span>
              <div className="min-w-0">
                <p className="text-[13px] font-semibold text-ink-800 dark:text-white">
                  {c.title}
                  <span className="ml-1.5 text-[11px] font-normal text-ink-400">{c.who}</span>
                </p>
                <p className="mt-1 text-[12.5px] leading-relaxed text-ink-600 dark:text-ink-300">{c.detail}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* 医疗与生活支持 */}
      <section className="mt-6">
        <h2 className="px-1 text-[13px] font-semibold text-ink-700 dark:text-ink-200">校内外可用的医疗与支持</h2>
        <ul className="mt-2.5 overflow-hidden rounded-2xl border border-[rgb(var(--border))]">
          {CAMPUS.medical.map((m, i) => (
            <li
              key={m.label}
              className={
                'flex flex-wrap items-baseline gap-x-2 gap-y-0.5 px-3 py-2 text-[12.5px] sm:px-3.5 sm:py-2.5 ' +
                (i % 2 ? 'bg-[rgb(var(--surface))]/60' : 'bg-[rgb(var(--surface))]/85')
              }
            >
              <span className="min-w-0 font-medium text-ink-800 dark:text-ink-100">{m.label}</span>
              <a
                href={'tel:' + m.tel}
                className="ml-auto inline-flex min-h-10 shrink-0 items-center whitespace-nowrap font-semibold text-brand-700 hover:underline dark:text-brand-300"
              >
                {m.number}
              </a>
              <span className="w-full text-[11.5px] leading-relaxed text-ink-500 sm:w-auto sm:flex-1 dark:text-ink-400">
                {m.detail}
              </span>
            </li>
          ))}
        </ul>
      </section>

      {/* 第一次咨询 */}
      <section className="mt-6 rounded-2xl border border-[rgb(var(--border))] bg-[rgb(var(--surface))]/80 p-4">
        <h2 className="text-[13px] font-semibold text-ink-800 dark:text-white">第一次去咨询，会经历什么</h2>
        <ul className="mt-2 space-y-1.5">
          {[
            '初访通常 30–50 分钟，聊最近发生的事，咨询师会和你一起定目标，不会让你一次讲完人生。',
            '你可以拒绝任何不舒服的话题，也可以要求换咨询师——这不影响你之后继续预约。',
            '除涉及生命安全与法律要求的情况外，内容保密；中心与院系之间不会同步你的谈话细节。',
            '咨询不是「被教育」，你不需要表现得懂事或乐观，也不需要先证明自己够严重。',
          ].map((t) => (
            <li key={t} className="flex gap-2 text-[12.5px] leading-relaxed text-ink-600 dark:text-ink-300">
              <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-brand-400" />
              {t}
            </li>
          ))}
        </ul>
      </section>

      {/* 热线 */}
      <section className="mt-6">
        <div className="flex items-center gap-2 px-1">
          <Icon name="phone" className="h-3.5 w-3.5 text-ink-400" />
          <h2 className="text-[13px] font-semibold text-ink-700 dark:text-ink-200">现在就能打的电话</h2>
        </div>
        <p className="mt-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-[12px] leading-relaxed text-rose-800 dark:text-rose-200">
          {EMERGENCY_NOTE}
        </p>
        <ul className="mt-2.5 grid gap-2 sm:grid-cols-2">
          {HOTLINES.map((h) => (
            <li
              key={h.name}
              className="rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--surface))]/80 px-3 py-2"
            >
              <p className="text-[11px] text-ink-400">{h.region}</p>
              <p className="mt-0.5 text-[12.5px] font-medium text-ink-800 dark:text-ink-100">{h.name}</p>
              <a
                href={h.tel ? 'tel:' + h.tel : undefined}
                className="mt-0.5 inline-flex min-h-10 items-center whitespace-nowrap text-[13px] font-semibold text-brand-700 hover:underline dark:text-brand-300"
              >
                {h.number}
              </a>
              {h.note ? <p className="mt-0.5 text-[11px] text-ink-400">{h.note}</p> : null}
            </li>
          ))}
        </ul>
      </section>

      {/* 信息来源 */}
      <section className="mt-6 rounded-2xl border border-amber-500/25 bg-amber-500/6 p-4">
        <div className="flex items-center gap-1.5 text-[11.5px] font-semibold text-amber-700 dark:text-amber-300">
          <Info className="h-3.5 w-3.5" />
          信息以学校官网为准（整理于 {CAMPUS.verifiedAt}）
        </div>
        <p className="mt-1.5 text-[12px] leading-relaxed text-ink-600 dark:text-ink-300">
          联系方式与预约方式会随学期调整。打不通时，直接走「智慧浙农林」APP 或到东湖校区 208/209 现场问；
          本页信息不构成医疗建议，也不替代任何一次真人评估。
        </p>
        <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1">
          {CAMPUS.sources.map((s) => (
            <a
              key={s.href}
              href={s.href}
              target="_blank"
              rel="noreferrer noopener"
              className="inline-flex min-h-10 items-center gap-1 text-[11.5px] text-brand-700 hover:underline dark:text-brand-300"
            >
              {s.label}
              <ExternalLink className="h-2.5 w-2.5" />
            </a>
          ))}
        </div>
      </section>

      <div className="mt-6 flex flex-wrap gap-2">
        <Button variant="primary" className="gap-1.5" onClick={() => setView('chat')}>
          先和心伴聊聊
          <ArrowRight className="h-3.5 w-3.5" />
        </Button>
        <Button variant="ghost" onClick={() => setView('assess')}>
          做一次自评量表
        </Button>
      </div>
    </div>
  )
}
