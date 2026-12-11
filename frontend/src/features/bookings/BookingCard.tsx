import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, CalendarDays, MapPin, Ticket, XCircle } from 'lucide-react';
import { CustomButton } from '../../components/ui/CustomButton';
import { BookingStatusBadge, CategoryBadge } from '../../components/ui/StatusBadge';
import { BookingItem } from '../../types/booking';

interface BookingCardProps {
  booking: BookingItem;
  onCancel: (bookingId: string) => Promise<void>;
}

export function BookingCard({ booking, onCancel }: BookingCardProps) {
  const [cancelling, setCancelling] = useState(false);

  const eventDate = new Date(booking.event.dateTime);
  const canCancel = booking.status === 'CONFIRMED' && eventDate > new Date();

  const handleCancel = async () => {
    setCancelling(true);
    try {
      await onCancel(booking.id);
    } finally {
      setCancelling(false);
    }
  };

  return (
    <article className="rounded-2xl bg-[#161A23] border border-white/[0.08] overflow-hidden shadow-[0_12px_32px_rgba(0,0,0,0.35)]">
      <div className="p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <BookingStatusBadge status={booking.status} />
            <CategoryBadge category={booking.event.category} />
            <span className="font-mono text-xs text-[#9CA3AF]">{booking.event.eventCode}</span>
          </div>

          <h3 className="text-xl font-bold text-[#F3F4F6]">{booking.event.name}</h3>

          <div className="flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-[#9CA3AF]">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#E86A33]" />
              {booking.event.venue}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="w-3.5 h-3.5 text-[#E86A33]" />
              {eventDate.toLocaleString()}
            </span>
            <span className="inline-flex items-center gap-1.5 font-mono text-[#D1D5DB]">
              <Ticket className="w-3.5 h-3.5 text-[#E86A33]" />
              {booking.tickets} {booking.tickets === 1 ? 'ticket' : 'tickets'}
            </span>
          </div>
        </div>

        <div className="flex sm:flex-row lg:flex-col items-start sm:items-center lg:items-end justify-between gap-3 pt-4 lg:pt-0 border-t lg:border-t-0 border-white/[0.07]">
          <div className="lg:text-right">
            <span className="block text-[10px] uppercase tracking-wider text-[#6B7280]">
              Total Paid · Booked {new Date(booking.bookedAt).toLocaleDateString()}
            </span>
            <span className="font-mono text-2xl font-bold text-white">
              ${booking.totalPrice.toFixed(2)}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Link to={`/bookings/${booking.id}`}>
              <CustomButton variant="secondary" size="sm" icon={<ArrowUpRight className="w-3.5 h-3.5" />}>
                Details
              </CustomButton>
            </Link>
            {canCancel && (
              <CustomButton
                variant="danger"
                size="sm"
                loading={cancelling}
                onClick={handleCancel}
                icon={<XCircle className="w-4 h-4" />}
              >
                Cancel
              </CustomButton>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
