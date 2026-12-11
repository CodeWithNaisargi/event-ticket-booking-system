import { MapPin, RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { useState } from 'react';
import { CustomButton } from '../../components/ui/CustomButton';
import { CustomDatePicker } from '../../components/ui/CustomDatePicker';
import { CustomInput } from '../../components/ui/CustomInput';
import { EventCategory, EventSearchParams } from '../../types/event';

interface EventFiltersProps {
  filters: EventSearchParams;
  onChange: (next: EventSearchParams) => void;
  onReset: () => void;
}

const CATEGORIES: Array<{ value: EventCategory | ''; label: string }> = [
  { value: '', label: 'All' },
  { value: 'CONCERT', label: 'Concert' },
  { value: 'CONFERENCE', label: 'Conference' },
  { value: 'SPORTS', label: 'Sports' },
  { value: 'THEATRE', label: 'Theatre' },
  { value: 'OTHER', label: 'Other' },
];

export function EventFilters({ filters, onChange, onReset }: EventFiltersProps) {
  const [showAdvanced, setShowAdvanced] = useState(false);

  const update = (patch: Partial<EventSearchParams>) => onChange({ ...filters, ...patch });

  return (
    <div className="rounded-2xl bg-[#161A23] border border-white/[0.08] p-4 sm:p-5 space-y-4">
      <div className="flex flex-col md:flex-row gap-3">
        <div className="flex-1">
          <CustomInput
            placeholder="Search events by name..."
            value={filters.name ?? ''}
            onChange={(e) => update({ name: e.target.value })}
            icon={<Search className="w-4 h-4" />}
          />
        </div>
        <div className="md:w-64">
          <CustomInput
            placeholder="Filter by venue..."
            value={filters.venue ?? ''}
            onChange={(e) => update({ venue: e.target.value })}
            icon={<MapPin className="w-4 h-4" />}
          />
        </div>
        <div className="flex items-center gap-2">
          <CustomButton
            variant="secondary"
            size="md"
            className="h-11"
            onClick={() => setShowAdvanced((prev) => !prev)}
            icon={<SlidersHorizontal className="w-4 h-4" />}
          >
            Filters
          </CustomButton>
          <CustomButton
            variant="ghost"
            size="md"
            className="h-11"
            onClick={onReset}
            icon={<RotateCcw className="w-4 h-4" />}
          >
            Reset
          </CustomButton>
        </div>
      </div>

      {/* Category Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {CATEGORIES.map((cat) => {
          const active = (filters.category ?? '') === cat.value;
          return (
            <button
              key={cat.label}
              type="button"
              onClick={() => update({ category: cat.value })}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer border ${
                active
                  ? 'bg-[#E86A33] text-white border-[#F27D49]/40 shadow-[0_0_16px_-4px_rgba(232,106,51,0.6)]'
                  : 'bg-[#11141B] text-[#9CA3AF] border-white/[0.08] hover:text-white hover:border-white/20'
              }`}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      {showAdvanced && (
        <div className="pt-3 border-t border-white/[0.07] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <CustomDatePicker
            label="From Date"
            value={filters.startDate ?? ''}
            onChange={(val) => update({ startDate: val })}
            placeholder="Start date"
          />
          <CustomDatePicker
            label="To Date"
            value={filters.endDate ?? ''}
            onChange={(val) => update({ endDate: val })}
            placeholder="End date"
          />
          <CustomInput
            label="Min Price ($)"
            placeholder="0"
            mono
            value={filters.minPrice ?? ''}
            onChange={(e) => update({ minPrice: e.target.value.replace(/[^0-9.]/g, '') })}
          />
          <CustomInput
            label="Max Price ($)"
            placeholder="500"
            mono
            value={filters.maxPrice ?? ''}
            onChange={(e) => update({ maxPrice: e.target.value.replace(/[^0-9.]/g, '') })}
          />
        </div>
      )}
    </div>
  );
}
