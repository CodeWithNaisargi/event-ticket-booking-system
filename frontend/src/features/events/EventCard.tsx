import { Link } from 'react-router-dom';
import { CalendarDays, MapPin, Ticket } from 'lucide-react';
import { EventItem } from '../../types/event';
import { CustomButton } from '../../components/ui/CustomButton';
import { CategoryBadge } from '../../components/ui/StatusBadge';

interface EventCardProps {
  event: EventItem;
  onBook: (event: EventItem) => void;
}

export function EventCard({ event, onBook }: EventCardProps) {
  const eventDate = new Date(event.dateTime);
  const isPast = eventDate <= new Date();
  const isSoldOut = event.seatsAvailable <= 0;
  const isDisabled = isPast || isSoldOut;
  const isLowSeats = !isSoldOut && event.seatsAvailable <= 15;

  const formattedDate = eventDate.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
  const formattedTime = eventDate.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });

  return (
    <article className="group rounded-2xl bg-[#161A23] border border-white/[0.08] hover:border-white/20 transition-all duration-200 flex flex-col justify-between overflow-hidden shadow-[0_12px_32px_rgba(0,0,0,0.35)]">
      <div className="p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <CategoryBadge category={event.category} />
          <span className="font-mono text-[11px] text-[#9CA3AF] bg-[#11141B] px-2 py-0.5 rounded-md border border-white/[0.06]">
            {event.eventCode}
          </span>
        </div>

        <div>
          <Link
            to={`/events/${event.id}`}
            className="text-lg font-bold text-[#F3F4F6] group-hover:text-[#F27D49] transition-colors leading-snug line-clamp-2 block"
          >
            {event.name}
          </Link>
          <div className="mt-3 space-y-1.5 text-xs text-[#9CA3AF]">
            <p className="flex items-center gap-2">
              <MapPin className="w-3.5 h-3.5 text-[#E86A33] shrink-0" />
              <span className="truncate">{event.venue}</span>
            </p>
            <p className="flex items-center gap-2">
              <CalendarDays className="w-3.5 h-3.5 text-[#E86A33] shrink-0" />
              <span>
                {formattedDate} · {formattedTime}
              </span>
            </p>
          </div>
        </div>

        <div className="pt-1">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="text-[#9CA3AF]">Availability</span>
            <span
              className={`font-mono font-medium ${
                isSoldOut
                  ? 'text-[#FB7185]'
                  : isLowSeats
                    ? 'text-[#F59E0B]'
                    : 'text-[#2DD4BF]'
              }`}
            >
              {isSoldOut ? 'SOLD OUT' : `${event.seatsAvailable} seats left`}
            </span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-[#11141B] overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${
                isSoldOut
                  ? 'w-0 bg-[#F43F5E]'
                  : isLowSeats
                    ? 'w-1/4 bg-[#F59E0B]'
                    : 'w-3/4 bg-[#2DD4BF]'
              }`}
            />
          </div>
        </div>
      </div>

      <div className="ticket-divider h-4 border-t border-dashed border-white/10" />

      <div className="px-5 py-4 bg-[#11141B]/70 flex items-center justify-between gap-3">
        <div>
          <span className="block text-[10px] uppercase tracking-wider text-[#6B7280]">Per Ticket</span>
          <span className="font-mono text-xl font-bold text-white">
            ${event.ticketPrice.toFixed(2)}
          </span>
        </div>

        <CustomButton
          variant={isDisabled ? 'secondary' : 'primary'}
          size="md"
          disabled={isDisabled}
          onClick={() => onBook(event)}
          icon={<Ticket className="w-4 h-4" />}
        >
          {isPast ? 'Started' : isSoldOut ? 'Sold Out' : 'Book'}
        </CustomButton>
      </div>
    </article>
  );
}
