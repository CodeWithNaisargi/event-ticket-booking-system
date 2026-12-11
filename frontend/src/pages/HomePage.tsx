import { useCallback, useEffect, useState } from 'react';
import { CalendarX2 } from 'lucide-react';
import { bookingsApi } from '../api/bookings.api';
import { ApiError } from '../api/client';
import { eventsApi } from '../api/events.api';
import { EmptyState } from '../components/ui/EmptyState';
import { SkeletonCard } from '../components/ui/SkeletonCard';
import { useToast } from '../components/ui/ToastProvider';
import { BookTicketModal } from '../features/events/BookTicketModal';
import { EventCard } from '../features/events/EventCard';
import { EventFilters } from '../features/events/EventFilters';
import { EventItem, EventSearchParams } from '../types/event';

const INITIAL_FILTERS: EventSearchParams = {
  name: '',
  venue: '',
  category: '',
  startDate: '',
  endDate: '',
  minPrice: '',
  maxPrice: '',
};

export function HomePage() {
  const { showToast } = useToast();
  const [events, setEvents] = useState<EventItem[]>([]);
  const [filters, setFilters] = useState<EventSearchParams>(INITIAL_FILTERS);
  const [loading, setLoading] = useState(true);
  const [bookingTarget, setBookingTarget] = useState<EventItem | null>(null);

  const fetchEvents = useCallback(
    async (activeFilters: EventSearchParams) => {
      setLoading(true);
      try {
        const hasFilter = Object.values(activeFilters).some((v) => v !== undefined && v !== '');
        const data = hasFilter
          ? await eventsApi.search(activeFilters)
          : await eventsApi.listUpcoming();
        setEvents(data);
      } catch (err) {
        const msg = err instanceof ApiError ? err.message : 'Failed to load events';
        showToast(msg, 'error');
      } finally {
        setLoading(false);
      }
    },
    [showToast],
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      void fetchEvents(filters);
    }, 200);
    return () => clearTimeout(timer);
  }, [filters, fetchEvents]);

  const handleConfirmBooking = async (eventId: string, tickets: number) => {
    try {
      const booking = await bookingsApi.book(eventId, tickets);
      showToast(`Booked ${tickets} ticket${tickets > 1 ? 's' : ''} successfully!`, 'success');
      await fetchEvents(filters);
      return booking;
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Booking failed';
      showToast(msg, 'error');
      throw err;
    }
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-mono uppercase tracking-widest text-[#F27D49]">
            Live Inventory
          </span>
          <h1 className="mt-1 text-3xl sm:text-4xl font-extrabold text-white">Upcoming Events</h1>
          <p className="mt-1.5 text-sm text-[#9CA3AF]">
            Discover concerts, conferences, sports, and theatre with instant seat confirmation.
          </p>
        </div>
        <div className="font-mono text-xs text-[#9CA3AF] px-3.5 py-2 rounded-xl bg-[#161A23] border border-white/[0.07]">
          {events.length} {events.length === 1 ? 'event' : 'events'} available
        </div>
      </section>

      <EventFilters
        filters={filters}
        onChange={setFilters}
        onReset={() => setFilters(INITIAL_FILTERS)}
      />

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, idx) => (
            <SkeletonCard key={idx} />
          ))}
        </div>
      ) : events.length === 0 ? (
        <EmptyState
          icon={<CalendarX2 className="w-6 h-6" />}
          title="No upcoming events match your filters"
          description="Try clearing your search or widening the date and price range."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {events.map((event) => (
            <EventCard key={event.id} event={event} onBook={setBookingTarget} />
          ))}
        </div>
      )}

      <BookTicketModal
        event={bookingTarget}
        onClose={() => setBookingTarget(null)}
        onConfirm={handleConfirmBooking}
      />
    </main>
  );
}
