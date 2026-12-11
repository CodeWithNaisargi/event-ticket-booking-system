import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Ticket } from 'lucide-react';
import { bookingsApi } from '../api/bookings.api';
import { ApiError } from '../api/client';
import { CustomButton } from '../components/ui/CustomButton';
import { EmptyState } from '../components/ui/EmptyState';
import { SkeletonCard } from '../components/ui/SkeletonCard';
import { useToast } from '../components/ui/ToastProvider';
import { BookingCard } from '../features/bookings/BookingCard';
import { BookingItem } from '../types/booking';

export function MyBookingsPage() {
  const { showToast } = useToast();
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [loading, setLoading] = useState(true);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    try {
      const data = await bookingsApi.myBookings();
      setBookings(data);
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Failed to load bookings';
      showToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    void loadBookings();
  }, [loadBookings]);

  const handleCancel = async (bookingId: string) => {
    try {
      await bookingsApi.cancel(bookingId);
      showToast('Booking cancelled and seats returned to inventory', 'success');
      await loadBookings();
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Failed to cancel booking';
      showToast(msg, 'error');
    }
  };

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
      <div>
        <span className="text-xs font-mono uppercase tracking-widest text-[#F27D49]">
          Your Passes
        </span>
        <h1 className="mt-1 text-3xl font-extrabold text-white">My Bookings</h1>
        <p className="mt-1.5 text-sm text-[#9CA3AF]">
          View your confirmed passes or cancel upcoming bookings before the event starts.
        </p>
      </div>

      {loading ? (
        <div className="space-y-4">
          <SkeletonCard />
          <SkeletonCard />
        </div>
      ) : bookings.length === 0 ? (
        <EmptyState
          icon={<Ticket className="w-6 h-6" />}
          title="No bookings yet"
          description="Browse upcoming events and reserve your first ticket pass."
          action={
            <Link to="/">
              <CustomButton variant="primary">Explore Events</CustomButton>
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => (
            <BookingCard key={booking.id} booking={booking} onCancel={handleCancel} />
          ))}
        </div>
      )}
    </main>
  );
}
