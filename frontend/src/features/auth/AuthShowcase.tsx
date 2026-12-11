import { CalendarDays, MapPin, Sparkles } from 'lucide-react';

export function AuthShowcase() {
  return (
    <div className="hidden lg:flex flex-col justify-between p-10 rounded-3xl bg-gradient-to-br from-[#161A23] via-[#11141B] to-[#0B0D11] border border-white/[0.08] relative overflow-hidden">
      <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[#E86A33]/15 blur-3xl pointer-events-none" />

      <div className="relative z-10">
        <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E86A33]/15 border border-[#E86A33]/30 text-xs font-medium text-[#F27D49]">
          <Sparkles className="w-3.5 h-3.5" />
          Curated Live Experiences
        </span>
        <h2 className="mt-6 text-3xl font-extrabold text-white leading-tight">
          Reserve front-row seats without the friction.
        </h2>
        <p className="mt-3 text-sm text-[#9CA3AF] leading-relaxed max-w-md">
          Real-time seat inventory, instant ticket passes, and effortless cancellations before curtain
          rise.
        </p>
      </div>

      {/* Tactile sample ticket pass */}
      <div className="relative z-10 mt-10 rounded-2xl bg-[#1A1F2B] border border-white/10 shadow-[0_24px_60px_rgba(0,0,0,0.6)] overflow-hidden">
        <div className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono uppercase tracking-widest text-[#F27D49]">
              CON-2027-01
            </span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono uppercase bg-[#2DD4BF]/15 text-[#2DD4BF] border border-[#2DD4BF]/30">
              Instant Pass
            </span>
          </div>
          <h3 className="mt-2.5 text-lg font-bold text-white">Midnight Echoes: Analog Synth Live</h3>
          <div className="mt-3 flex flex-wrap gap-4 text-xs text-[#9CA3AF]">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#E86A33]" />
              The Foundry Hall, SF
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="w-3.5 h-3.5 text-[#E86A33]" />
              8:30 PM Doors
            </span>
          </div>
        </div>
        <div className="ticket-divider h-4 border-t border-dashed border-white/15" />
        <div className="px-5 py-3.5 bg-[#131720] flex items-center justify-between">
          <span className="text-xs text-[#9CA3AF]">Verified Seat Lock</span>
          <span className="font-mono text-sm font-semibold text-white">\$78.00 / ticket</span>
        </div>
      </div>
    </div>
  );
}
