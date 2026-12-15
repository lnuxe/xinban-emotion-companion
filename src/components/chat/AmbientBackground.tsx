export function AmbientBackground() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute -left-32 -top-40 h-[38rem] w-[38rem] rounded-full bg-brand-400/26 blur-[120px] dark:bg-brand-600/22 animate-float" />
      <div
        className="absolute -right-24 top-1/3 h-[32rem] w-[32rem] rounded-full bg-peach-300/28 blur-[120px] dark:bg-peach-500/14 animate-float"
        style={{ animationDelay: '-3s' }}
      />
      <div
        className="absolute bottom-[-18rem] left-1/3 h-[34rem] w-[34rem] rounded-full bg-sky-300/22 blur-[130px] dark:bg-indigo-700/18 animate-float"
        style={{ animationDelay: '-6s' }}
      />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(255,255,255,0.7),transparent_55%)] dark:bg-[radial-gradient(circle_at_50%_0%,rgba(109,91,208,0.14),transparent_60%)]" />
    </div>
  )
}
