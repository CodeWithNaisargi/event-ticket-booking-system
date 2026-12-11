import { BookingStatus } from '../../types/booking';
import { EventCategory } from '../../types/event';

const categoryStyles: Record<EventCategory, string> = {
  CONCERT: 'bg-[#E86A33]/15 text-[#F27D49] border-[#E86A33]/30',
  CONFERENCE: 'bg-[#38BDF8]/15 text-[#7DD3FC] border-[#38BDF8]/30',
  SPORTS: 'bg-[#2DD4BF]/15 text-[#5EEAD4] border-[#2DD4BF]/30',
  THEATRE: 'bg-[#C084FC]/15 text-[#D8B4FE] border-[#C084FC]/30',
  OTHER: 'bg-white/10 text-[#D1D5DB] border-white/15',
};

export function CategoryBadge({ category }: { category: EventCategory }) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium uppercase tracking-wider border ${categoryStyles[category]}`}
    >
      {category}
    </span>
  );
}

export function BookingStatusBadge({ status }: { status: BookingStatus }) {
  const styles =
    status === 'CONFIRMED'
      ? 'bg-[#2DD4BF]/15 text-[#2DD4BF] border-[#2DD4BF]/30'
      : 'bg-[#F43F5E]/15 text-[#FB7185] border-[#F43F5E]/30';

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium uppercase tracking-wider border ${styles}`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full ${
          status === 'CONFIRMED' ? 'bg-[#2DD4BF]' : 'bg-[#FB7185]'
        }`}
      />
      {status}
    </span>
  );
}
