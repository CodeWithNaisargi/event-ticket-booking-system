import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Calendar as CalendarIcon, ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Clock, X } from 'lucide-react';

interface CustomDatePickerProps {
  label?: string;
  value: string; // ISO string or YYYY-MM-DD
  onChange: (value: string) => void;
  includeTime?: boolean;
  placeholder?: string;
}

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

function to12Hour(date: Date | null): { hour12: number; minute: number; period: 'AM' | 'PM' } {
  if (!date) return { hour12: 7, minute: 30, period: 'PM' };
  const h24 = date.getHours();
  const period: 'AM' | 'PM' = h24 >= 12 ? 'PM' : 'AM';
  const hour12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return { hour12, minute: date.getMinutes(), period };
}

function to24Hour(hour12: number, period: 'AM' | 'PM'): number {
  if (period === 'AM') return hour12 === 12 ? 0 : hour12;
  return hour12 === 12 ? 12 : hour12 + 12;
}

export function CustomDatePicker({
  label,
  value,
  onChange,
  includeTime = false,
  placeholder = 'Select date',
}: CustomDatePickerProps) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLDivElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const [coords, setCoords] = useState<{ top: number; left: number }>({ top: 0, left: 0 });

  const parsed = value ? new Date(value) : null;
  const validDate = parsed && !Number.isNaN(parsed.getTime()) ? parsed : null;

  const [viewDate, setViewDate] = useState<Date>(() => validDate ?? new Date());
  const initialTime = to12Hour(validDate);
  const [hour12, setHour12] = useState<number>(initialTime.hour12);
  const [minute, setMinute] = useState<number>(initialTime.minute);
  const [period, setPeriod] = useState<'AM' | 'PM'>(initialTime.period);

  useEffect(() => {
    if (validDate && includeTime) {
      const t = to12Hour(validDate);
      setHour12(t.hour12);
      setMinute(t.minute);
      setPeriod(t.period);
    }
  }, [value, includeTime]);

  const updatePosition = useCallback(() => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const popoverHeight = popoverRef.current?.offsetHeight ?? (includeTime ? 410 : 300);
    const popoverWidth = 288; // w-72
    const spaceBelow = window.innerHeight - rect.bottom;
    const openUpward = spaceBelow < popoverHeight + 12 && rect.top > popoverHeight + 12;

    const top = openUpward
      ? Math.max(8, rect.top - popoverHeight - 6)
      : Math.min(window.innerHeight - popoverHeight - 8, rect.bottom + 6);
    const left = Math.min(Math.max(8, rect.left), window.innerWidth - popoverWidth - 8);

    setCoords({ top, left });
  }, [includeTime]);

  useLayoutEffect(() => {
    if (open) {
      updatePosition();
    }
  }, [open, updatePosition]);

  useEffect(() => {
    if (!open) return;
    function onOutside(e: MouseEvent) {
      const target = e.target as Node;
      if (
        triggerRef.current &&
        !triggerRef.current.contains(target) &&
        popoverRef.current &&
        !popoverRef.current.contains(target)
      ) {
        setOpen(false);
      }
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false);
    }
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
    };
  }, [open, updatePosition]);

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const emitDateTime = (
    targetYear: number,
    targetMonth: number,
    targetDay: number,
    h12: number,
    min: number,
    per: 'AM' | 'PM',
  ) => {
    if (includeTime) {
      const h24 = to24Hour(h12, per);
      const next = new Date(targetYear, targetMonth, targetDay, h24, min, 0, 0);
      onChange(next.toISOString());
    } else {
      const mm = String(targetMonth + 1).padStart(2, '0');
      const dd = String(targetDay).padStart(2, '0');
      onChange(`${targetYear}-${mm}-${dd}`);
      setOpen(false);
    }
  };

  const applyTimeChange = (nextH12: number, nextMin: number, nextPer: 'AM' | 'PM') => {
    setHour12(nextH12);
    setMinute(nextMin);
    setPeriod(nextPer);
    const base = validDate ?? viewDate;
    emitDateTime(base.getFullYear(), base.getMonth(), base.getDate(), nextH12, nextMin, nextPer);
  };

  const stepHour = (delta: number) => {
    const next = ((hour12 - 1 + delta + 12) % 12) + 1;
    applyTimeChange(next, minute, period);
  };

  const stepMinute = (delta: number) => {
    const next = (minute + delta + 60) % 60;
    applyTimeChange(hour12, next, period);
  };

  const formattedDisplay = validDate
    ? includeTime
      ? validDate.toLocaleString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
          hour: 'numeric',
          minute: '2-digit',
        })
      : validDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    : '';

  return (
    <div className="relative space-y-1.5">
      {label && (
        <span className="block text-xs font-medium uppercase tracking-wider text-[#9CA3AF]">
          {label}
        </span>
      )}
      <div
        ref={triggerRef}
        className={`h-11 px-3.5 rounded-xl bg-[#11141B] border flex items-center justify-between gap-2 transition-all cursor-pointer ${
          open
            ? 'border-[#E86A33] ring-2 ring-[#E86A33]/20'
            : 'border-white/10 hover:border-white/20'
        }`}
        onClick={() => setOpen((prev) => !prev)}
      >
        <span className="flex items-center gap-2.5 truncate">
          <CalendarIcon className="w-4 h-4 text-[#6B7280] shrink-0" />
          <span className={`text-sm truncate ${formattedDisplay ? 'text-[#F3F4F6]' : 'text-[#4B5563]'}`}>
            {formattedDisplay || placeholder}
          </span>
        </span>
        {value && (
          <button
            type="button"
            aria-label="Clear date"
            onClick={(e) => {
              e.stopPropagation();
              onChange('');
            }}
            className="text-[#6B7280] hover:text-white p-0.5 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {open &&
        createPortal(
          <div
            ref={popoverRef}
            style={{ top: coords.top, left: coords.left }}
            className="fixed z-[70] w-72 rounded-2xl bg-[#161A23] border border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.8)] p-3.5"
          >
            <div className="flex items-center justify-between mb-3">
              <button
                type="button"
                onClick={() => setViewDate(new Date(year, month - 1, 1))}
                className="p-1.5 rounded-lg hover:bg-white/[0.06] text-[#9CA3AF] hover:text-white cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-sm font-semibold text-[#F3F4F6]">
                {viewDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
              </span>
              <button
                type="button"
                onClick={() => setViewDate(new Date(year, month + 1, 1))}
                className="p-1.5 rounded-lg hover:bg-white/[0.06] text-[#9CA3AF] hover:text-white cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center mb-1">
              {WEEKDAYS.map((d) => (
                <span key={d} className="text-[11px] font-medium text-[#6B7280] py-1">
                  {d}
                </span>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1">
              {Array.from({ length: firstDay }).map((_, idx) => (
                <span key={`empty-${idx}`} />
              ))}
              {Array.from({ length: daysInMonth }).map((_, idx) => {
                const day = idx + 1;
                const isSelected =
                  validDate &&
                  validDate.getFullYear() === year &&
                  validDate.getMonth() === month &&
                  validDate.getDate() === day;

                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => emitDateTime(year, month, day, hour12, minute, period)}
                    className={`h-8 rounded-lg text-xs font-mono transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#E86A33] text-white font-semibold'
                        : 'text-[#D1D5DB] hover:bg-white/[0.08]'
                    }`}
                  >
                    {day}
                  </button>
                );
              })}
            </div>

            {includeTime && (
              <div className="mt-3 pt-3 border-t border-white/10 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-[#9CA3AF]">
                    <Clock className="w-3.5 h-3.5 text-[#E86A33]" />
                    Custom Time
                  </span>
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    className="text-xs font-medium text-[#F27D49] hover:text-[#E86A33] cursor-pointer"
                  >
                    Done
                  </button>
                </div>

                <div className="flex items-center justify-between gap-2 bg-[#11141B] border border-white/10 rounded-xl p-2">
                  {/* Hour control */}
                  <div className="flex flex-col items-center">
                    <button
                      type="button"
                      aria-label="Increment hour"
                      onClick={() => stepHour(1)}
                      className="p-0.5 text-[#6B7280] hover:text-white cursor-pointer"
                    >
                      <ChevronUp className="w-3.5 h-3.5" />
                    </button>
                    <input
                      type="text"
                      inputMode="numeric"
                      aria-label="Hour"
                      value={String(hour12).padStart(2, '0')}
                      onChange={(e) => {
                        const num = Number(e.target.value.replace(/\D/g, ''));
                        if (num >= 1 && num <= 12) applyTimeChange(num, minute, period);
                      }}
                      className="w-9 text-center font-mono text-sm font-semibold text-white bg-transparent outline-none"
                    />
                    <button
                      type="button"
                      aria-label="Decrement hour"
                      onClick={() => stepHour(-1)}
                      className="p-0.5 text-[#6B7280] hover:text-white cursor-pointer"
                    >
                      <ChevronDown className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <span className="font-mono text-base font-bold text-[#6B7280]">:</span>

                  {/* Minute control */}
                  <div className="flex flex-col items-center">
                    <button
                      type="button"
                      aria-label="Increment minute"
                      onClick={() => stepMinute(1)}
                      className="p-0.5 text-[#6B7280] hover:text-white cursor-pointer"
                    >
                      <ChevronUp className="w-3.5 h-3.5" />
                    </button>
                    <input
                      type="text"
                      inputMode="numeric"
                      aria-label="Minute"
                      value={String(minute).padStart(2, '0')}
                      onChange={(e) => {
                        const raw = e.target.value.replace(/\D/g, '');
                        if (raw === '') return;
                        const num = Math.min(59, Number(raw));
                        applyTimeChange(hour12, num, period);
                      }}
                      className="w-9 text-center font-mono text-sm font-semibold text-white bg-transparent outline-none"
                    />
                    <button
                      type="button"
                      aria-label="Decrement minute"
                      onClick={() => stepMinute(-1)}
                      className="p-0.5 text-[#6B7280] hover:text-white cursor-pointer"
                    >
                      <ChevronDown className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* AM / PM toggle */}
                  <div className="flex flex-col gap-1 ml-auto">
                    {(['AM', 'PM'] as const).map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => applyTimeChange(hour12, minute, p)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-semibold cursor-pointer transition-colors ${
                          period === p
                            ? 'bg-[#E86A33] text-white'
                            : 'bg-[#161A23] text-[#9CA3AF] hover:text-white'
                        }`}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>,
          document.body,
        )}
    </div>
  );
}
