import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CalendarDays, MapPin, QrCode, Ticket, XCircle } from 'lucide-react';
import { bookingsApi } from '../api/bookings.api';
import { ApiError } from '../api/client';
import { CustomButton } from '../components/ui/CustomButton';
import { SkeletonCard } from '../components/ui/SkeletonCard';
import { BookingStatusBadge, CategoryBadge } from '../components/ui/StatusBadge';
import { useToast } from '../components/ui/ToastProvider';
import { BookingItem } from '../types/booking';

export function BookingDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { showToast } = useToast();
  const [booking, setBooking] = useState<BookingItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);

  const loadBooking = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const data = await bookingsApi.getById(id);
      setBooking(data);
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Failed to load booking details';
      showToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  }, [id, showToast]);

  useEffect(() => {
    void loadBooking();
  }, [loadBooking]);

  const handleCancel = async () => {
    if (!booking) return;
    setCancelling(true);
    try {
      const updated = await bookingsApi.cancel(booking.id);
      setBooking(updated);
      showToast('Booking cancelled and seats returned to inventory', 'success');
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Failed to cancel booking';
      showToast(msg, 'error');
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return (
      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
        <SkeletonCard />
      </main>
    );
  }

  if (!booking) {
    return (
      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-4">
        <Link to="/bookings" className="inline-flex items-center gap-2 text-sm text-[#9CA3AF] hover:text-white">
          <ArrowLeft className="w-4 h-4" />
          Back to My Bookings
        </Link>
        <div className="rounded-2xl bg-[#161A23] border border-white/[0.08] p-8 text-center text-[#9CA3AF]">
          Booking not found.
        </div>
      </main>
    );
  }

  const eventDate = new Date(booking.event.dateTime);
  const canCancel = booking.status === 'CONFIRMED' && eventDate > new Date();
  const unitPrice = booking.tickets > 0 ? booking.totalPrice / booking.tickets : booking.event.ticketPrice;

  return (
    <main className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
      <Link
        to="/bookings"
        className="inline-flex items-center gap-2 text-sm text-[#9CA3AF] hover:text-white transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to My Bookings
      </Link>

      <div className="rounded-3xl bg-[#161A23] border border-white/[0.08] overflow-hidden shadow-[0_24px_60px_rgba(0,0,0,0.55)]">
        {/* Header */}
        <div className="p-6 sm:p-8 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <BookingStatusBadge status={booking.status} />
              <CategoryBadge category={booking.event.category} />
            </div>
            <span className="font-mono text-xs text-[#9CA3AF]">
              REF #{booking.id.slice(0, 8).toUpperCase()}
            </span>
          </div>

          <div>
            <Link
              to={`/events/${booking.event.id}`}
              className="text-2xl sm:text-3xl font-extrabold text-white hover:text-[#F27D49] transition-colors"
            >
              {booking.event.name}
            </Link>
            <p className="font-mono text-xs text-[#F27D49] mt-1">{booking.event.eventCode}</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div className="rounded-xl bg-[#11141B] border border-white/[0.07] p-4 space-y-1">
              <span className="text-[11px] uppercase tracking-wider text-[#6B7280]">Venue</span>
              <p className="text-sm font-medium text-[#F3F4F6] flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#E86A33] shrink-0" />
                {booking.event.venue}
              </p>
            </div>
            <div className="rounded-xl bg-[#11141B] border border-white/[0.07] p-4 space-y-1">
              <span className="text-[11px] uppercase tracking-wider text-[#6B7280]">Event Date & Time</span>
              <p className="text-sm font-medium text-[#F3F4F6] flex items-center gap-2">
                <CalendarDays className="w-4 h-4 text-[#E86A33] shrink-0" />
                {eventDate.toLocaleString()}
              </p>
            </div>
          </div>
        </div>

        <div className="ticket-divider h-5 border-t border-dashed border-white/15" />

        {/* Pass & Payment Summary */}
        <div className="p-6 sm:p-8 bg-[#11141B]/70 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-[#161A23] border border-white/10 flex items-center justify-center text-[#E86A33]">
              <QrCode className="w-9 h-9" />
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm text-[#F3F4F6] font-medium">
                <Ticket className="w-4 h-4 text-[#E86A33]" />
                <span className="font-mono">{booking.tickets}</span>
                <span>{booking.tickets === 1 ? 'Admit One Pass' : 'Group Passes'}</span>
              </div>
              <p className="text-xs text-[#9CA3AF]">
                ${unitPrice.toFixed(2)} / ticket · Booked {new Date(booking.bookedAt).toLocaleString()}
              </p>
            </div>
          </div>

          <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto gap-3">
            <div className="sm:text-right">
              <span className="block text-[11px] uppercase tracking-wider text-[#6B7280]">Total Paid</span>
              <span className="font-mono text-2xl font-bold text-white">
                ${booking.totalPrice.toFixed(2)}
              </span>
            </div>

            {canCancel && (
              <CustomButton
                variant="danger"
                size="sm"
                loading={cancelling}
                onClick={handleCancel}
                icon={<XCircle className="w-4 h-4" />}
              >
                Cancel Booking
              </CustomButton>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
