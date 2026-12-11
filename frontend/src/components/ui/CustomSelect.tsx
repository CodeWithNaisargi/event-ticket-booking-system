import { ReactNode, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown } from 'lucide-react';

export interface SelectOption<T extends string = string> {
  value: T;
  label: string;
}

interface CustomSelectProps<T extends string = string> {
  label?: string;
  value: T;
  options: SelectOption<T>[];
  onChange: (value: T) => void;
  placeholder?: string;
  icon?: ReactNode;
}

export function CustomSelect<T extends string = string>({
  label,
  value,
  options,
  onChange,
  placeholder = 'Select...',
  icon,
}: CustomSelectProps<T>) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const [coords, setCoords] = useState<{ top: number; left: number; width: number }>({
    top: 0,
    left: 0,
    width: 200,
  });

  const selected = options.find((opt) => opt.value === value);

  const updatePosition = useCallback(() => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const menuHeight = listRef.current?.offsetHeight ?? 220;
    const spaceBelow = window.innerHeight - rect.bottom;
    const openUpward = spaceBelow < menuHeight + 12 && rect.top > menuHeight + 12;

    setCoords({
      top: openUpward ? Math.max(8, rect.top - menuHeight - 6) : rect.bottom + 6,
      left: rect.left,
      width: rect.width,
    });
  }, []);

  useLayoutEffect(() => {
    if (open) {
      updatePosition();
    }
  }, [open, updatePosition]);

  useEffect(() => {
    if (!open) return;
    function handleOutside(e: MouseEvent) {
      const target = e.target as Node;
      if (
        triggerRef.current &&
        !triggerRef.current.contains(target) &&
        listRef.current &&
        !listRef.current.contains(target)
      ) {
        setOpen(false);
      }
    }
    function handleEscape(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false);
    }
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEscape);
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEscape);
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
    };
  }, [open, updatePosition]);

  return (
    <div className="relative space-y-1.5">
      {label && (
        <span className="block text-xs font-medium uppercase tracking-wider text-[#9CA3AF]">
          {label}
        </span>
      )}
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className={`w-full h-11 px-3.5 rounded-xl bg-[#11141B] border text-left flex items-center justify-between gap-2 transition-all duration-150 cursor-pointer outline-none ${
          open
            ? 'border-[#E86A33] ring-2 ring-[#E86A33]/20'
            : 'border-white/10 hover:border-white/20'
        }`}
      >
        <span className="flex items-center gap-2.5 truncate">
          {icon && <span className="text-[#6B7280] shrink-0">{icon}</span>}
          <span className={`text-sm truncate ${selected ? 'text-[#F3F4F6]' : 'text-[#4B5563]'}`}>
            {selected ? selected.label : placeholder}
          </span>
        </span>
        <ChevronDown
          className={`w-4 h-4 text-[#6B7280] shrink-0 transition-transform duration-150 ${
            open ? 'rotate-180 text-[#E86A33]' : ''
          }`}
        />
      </button>

      {open &&
        createPortal(
          <ul
            ref={listRef}
            role="listbox"
            style={{ top: coords.top, left: coords.left, width: coords.width }}
            className="fixed z-[70] rounded-xl bg-[#161A23] border border-white/10 shadow-[0_18px_40px_rgba(0,0,0,0.75)] py-1.5 max-h-60 overflow-auto"
          >
            {options.map((option) => {
              const isSelected = option.value === value;
              return (
                <li key={option.value || '__empty'}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => {
                      onChange(option.value);
                      setOpen(false);
                    }}
                    className={`w-full px-3.5 py-2 text-left text-sm flex items-center justify-between transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#E86A33]/15 text-[#F27D49] font-medium'
                        : 'text-[#D1D5DB] hover:bg-white/[0.06]'
                    }`}
                  >
                    <span>{option.label}</span>
                    {isSelected && <Check className="w-4 h-4 text-[#E86A33]" />}
                  </button>
                </li>
              );
            })}
          </ul>,
          document.body,
        )}
    </div>
  );
}
