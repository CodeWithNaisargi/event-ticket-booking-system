export function SkeletonCard() {
  return (
    <div className="rounded-2xl bg-[#161A23] border border-white/[0.07] p-5 space-y-4 animate-pulse">
      <div className="flex justify-between">
        <div className="h-5 w-20 rounded-full bg-white/[0.07]" />
        <div className="h-5 w-24 rounded bg-white/[0.07]" />
      </div>
      <div className="space-y-2">
        <div className="h-6 w-3/4 rounded bg-white/[0.08]" />
        <div className="h-4 w-1/2 rounded bg-white/[0.05]" />
      </div>
      <div className="pt-4 border-t border-white/[0.07] flex justify-between items-center">
        <div className="h-7 w-16 rounded bg-white/[0.08]" />
        <div className="h-10 w-28 rounded-xl bg-white/[0.08]" />
      </div>
    </div>
  );
}
