import { Minus, Plus } from 'lucide-react';

interface TicketStepperProps {
  value: number;
  min?: number;
  max: number;
  onChange: (value: number) => void;
  label?: string;
}

export function TicketStepper({ value, min = 1, max, onChange, label }: TicketStepperProps) {
  const decrement = () => onChange(Math.max(min, value - 1));
  const increment = () => onChange(Math.min(max, value + 1));

  return (
    <div className="space-y-1.5">
      {label && (
        <span className="block text-xs font-medium uppercase tracking-wider text-[#9CA3AF]">
          {label}
        </span>
      )}
      <div className="inline-flex items-center rounded-xl bg-[#11141B] border border-white/10 p-1 gap-2">
        <button
          type="button"
          onClick={decrement}
          disabled={value <= min}
          aria-label="Decrease quantity"
          className="w-9 h-9 rounded-lg flex items-center justify-center text-[#D1D5DB] hover:bg-white/[0.08] disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
        >
          <Minus className="w-4 h-4" />
        </button>
        <span
          aria-live="polite"
          className="w-10 text-center font-mono text-base font-semibold text-[#F3F4F6]"
        >
          {value}
        </span>
        <button
          type="button"
          onClick={increment}
          disabled={value >= max}
          aria-label="Increase quantity"
          className="w-9 h-9 rounded-lg flex items-center justify-center text-[#D1D5DB] hover:bg-white/[0.08] disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
