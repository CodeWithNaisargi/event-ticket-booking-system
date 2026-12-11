import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarDays,
  Edit3,
  MapPin,
  PlusCircle,
  Ticket,
  Trash2,
  Users,
} from 'lucide-react';
import { bookingsApi } from '../api/bookings.api';
import { ApiError } from '../api/client';
import { eventsApi } from '../api/events.api';
import { CustomButton } from '../components/ui/CustomButton';
import { SkeletonCard } from '../components/ui/SkeletonCard';
import { BookingStatusBadge, CategoryBadge } from '../components/ui/StatusBadge';
import { useToast } from '../components/ui/ToastProvider';
import { useAuth } from '../context/AuthContext';
import { AddSeatsModal } from '../features/admin/AddSeatsModal';
import { EventFormModal } from '../features/admin/EventFormModal';
import { BookTicketModal } from '../features/events/BookTicketModal';
import { EventBookingAttendee } from '../types/booking';
import { EventItem, EventPayload } from '../types/event';

export function EventDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { isAdmin } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [event, setEvent] = useState<EventItem | null>(null);
  const [attendees, setAttendees] = useState<EventBookingAttendee[]>([]);
  const [loading, setLoading] = useState(true);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [seatsOpen, setSeatsOpen] = useState(false);

  const loadData = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const ev = await eventsApi.getById(id);
      setEvent(ev);
      if (isAdmin) {
        const roster = await eventsApi.getEventBookings(id);
        setAttendees(roster);
      }
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Failed to load event details';
      showToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  }, [id, isAdmin, showToast]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleBook = async (eventId: string, tickets: number) => {
    const booking = await bookingsApi.book(eventId, tickets);
    showToast(`Booked ${tickets} ticket${tickets > 1 ? 's' : ''} successfully!`, 'success');
    await loadData();
    return booking;
  };

  const handleUpdate = async (payload: EventPayload, eventId?: string) => {
    if (!eventId) return;
    await eventsApi.update(eventId, payload);
    showToast('Event updated successfully', 'success');
    await loadData();
  };

  const handleAddSeats = async (eventId: string, seats: number) => {
    await eventsApi.addSeats(eventId, seats);
    showToast(`Added ${seats} seats`, 'success');
    await loadData();
  };

  const handleDelete = async () => {
    if (!event) return;
    try {
      await eventsApi.remove(event.id);
      showToast(`Deleted "${event.name}"`, 'info');
      navigate(isAdmin ? '/admin' : '/');
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Failed to delete event';
      showToast(msg, 'error');
    }
  };

  if (loading) {
    return (
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
        <SkeletonCard />
      </main>
    );
  }

  if (!event) {
    return (
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-4">
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-[#9CA3AF] hover:text-white">
          <ArrowLeft className="w-4 h-4" />
          Back to Events
        </Link>
        <div className="rounded-2xl bg-[#161A23] border border-white/[0.08] p-8 text-center text-[#9CA3AF]">
          Event not found.
        </div>
      </main>
    );
  }

  const eventDate = new Date(event.dateTime);
  const isPast = eventDate <= new Date();
  const isSoldOut = event.seatsAvailable <= 0;

  const confirmedBookings = attendees.filter((b) => b.status === 'CONFIRMED');
  const ticketsSold = confirmedBookings.reduce((sum, b) => sum + b.tickets, 0);
  const totalRevenue = confirmedBookings.reduce((sum, b) => sum + b.totalPrice, 0);

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
      <div className="flex items-center justify-between gap-4">
        <Link
          to={isAdmin ? '/admin' : '/'}
          className="inline-flex items-center gap-2 text-sm text-[#9CA3AF] hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          {isAdmin ? 'Back to Admin Console' : 'Back to Events'}
        </Link>

        {isAdmin && (
          <div className="flex flex-wrap items-center gap-2">
            <CustomButton
              variant="secondary"
              size="sm"
              onClick={() => setSeatsOpen(true)}
              icon={<PlusCircle className="w-4 h-4" />}
            >
              Add Seats
            </CustomButton>
            <CustomButton
              variant="secondary"
              size="sm"
              onClick={() => setEditOpen(true)}
              icon={<Edit3 className="w-4 h-4" />}
            >
              Edit Event
            </CustomButton>
            <CustomButton
              variant="danger"
              size="sm"
              onClick={handleDelete}
              icon={<Trash2 className="w-4 h-4" />}
            >
              Delete
            </CustomButton>
          </div>
        )}
      </div>

      {/* Hero Card */}
      <section className="rounded-3xl bg-[#161A23] border border-white/[0.08] p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-[0_20px_50px_rgba(0,0,0,0.45)]">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <CategoryBadge category={event.category} />
            <span className="font-mono text-xs text-[#F27D49] bg-[#11141B] px-2.5 py-0.5 rounded-md border border-white/[0.07]">
              {event.eventCode}
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold text-white">{event.name}</h1>

          <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-[#9CA3AF]">
            <span className="inline-flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#E86A33]" />
              {event.venue}
            </span>
            <span className="inline-flex items-center gap-2">
              <CalendarDays className="w-4 h-4 text-[#E86A33]" />
              {eventDate.toLocaleString()}
            </span>
          </div>
        </div>

        <div className="flex sm:flex-row lg:flex-col items-start sm:items-center lg:items-end justify-between gap-4 pt-5 lg:pt-0 border-t lg:border-t-0 border-white/[0.07] shrink-0">
          <div className="lg:text-right">
            <span className="block text-xs uppercase tracking-wider text-[#6B7280]">
              {isSoldOut ? 'Sold Out' : `${event.seatsAvailable} seats available`}
            </span>
            <span className="font-mono text-3xl font-bold text-white">
              ${event.ticketPrice.toFixed(2)}
            </span>
          </div>

          <CustomButton
            variant={isPast || isSoldOut ? 'secondary' : 'primary'}
            size="lg"
            disabled={isPast || isSoldOut}
            onClick={() => setBookingOpen(true)}
            icon={<Ticket className="w-4 h-4" />}
          >
            {isPast ? 'Event Started' : isSoldOut ? 'Sold Out' : 'Book Tickets'}
          </CustomButton>
        </div>
      </section>

      {/* Admin Roster & Analytics */}
      {isAdmin && (
        <section className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="rounded-2xl bg-[#161A23] border border-white/[0.08] p-5">
              <span className="text-xs uppercase tracking-wider text-[#9CA3AF]">Confirmed Bookings</span>
              <p className="mt-2 font-mono text-2xl font-bold text-white">{confirmedBookings.length}</p>
            </div>
            <div className="rounded-2xl bg-[#161A23] border border-white/[0.08] p-5">
              <span className="text-xs uppercase tracking-wider text-[#9CA3AF]">Tickets Sold</span>
              <p className="mt-2 font-mono text-2xl font-bold text-[#2DD4BF]">{ticketsSold}</p>
            </div>
            <div className="rounded-2xl bg-[#161A23] border border-white/[0.08] p-5">
              <span className="text-xs uppercase tracking-wider text-[#9CA3AF]">Total Revenue</span>
              <p className="mt-2 font-mono text-2xl font-bold text-[#F27D49]">
                ${totalRevenue.toFixed(2)}
              </p>
            </div>
            <div className="rounded-2xl bg-[#161A23] border border-white/[0.08] p-5">
              <span className="text-xs uppercase tracking-wider text-[#9CA3AF]">Seats Remaining</span>
              <p className="mt-2 font-mono text-2xl font-bold text-white">{event.seatsAvailable}</p>
            </div>
          </div>

          <div className="rounded-2xl bg-[#161A23] border border-white/[0.08] overflow-hidden">
            <div className="px-6 py-4 border-b border-white/[0.07] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Users className="w-4 h-4 text-[#E86A33]" />
                <h2 className="text-base font-bold text-white">Booked Users Roster</h2>
              </div>
              <span className="font-mono text-xs text-[#9CA3AF]">
                {attendees.length} {attendees.length === 1 ? 'record' : 'records'}
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/[0.07] bg-[#11141B] text-[11px] font-mono uppercase tracking-wider text-[#9CA3AF]">
                    <th className="py-3.5 px-5">User</th>
                    <th className="py-3.5 px-5">Email</th>
                    <th className="py-3.5 px-5">Tickets</th>
                    <th className="py-3.5 px-5">Total Paid</th>
                    <th className="py-3.5 px-5">Booked At</th>
                    <th className="py-3.5 px-5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06] text-sm">
                  {attendees.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-10 text-center text-[#9CA3AF]">
                        No bookings for this event yet.
                      </td>
                    </tr>
                  ) : (
                    attendees.map((b) => (
                      <tr key={b.id} className="hover:bg-white/[0.02]">
                        <td className="py-3.5 px-5 font-medium text-[#F3F4F6]">{b.user.name}</td>
                        <td className="py-3.5 px-5 text-xs text-[#9CA3AF]">{b.user.email}</td>
                        <td className="py-3.5 px-5 font-mono text-white">{b.tickets}</td>
                        <td className="py-3.5 px-5 font-mono text-white">
                          ${b.totalPrice.toFixed(2)}
                        </td>
                        <td className="py-3.5 px-5 text-xs text-[#9CA3AF]">
                          {new Date(b.bookedAt).toLocaleString()}
                        </td>
                        <td className="py-3.5 px-5">
                          <BookingStatusBadge status={b.status} />
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      <BookTicketModal
        event={bookingOpen ? event : null}
        onClose={() => setBookingOpen(false)}
        onConfirm={handleBook}
      />

      {isAdmin && (
        <>
          <EventFormModal
            open={editOpen}
            editingEvent={event}
            onClose={() => setEditOpen(false)}
            onSubmit={handleUpdate}
          />
          <AddSeatsModal
            event={seatsOpen ? event : null}
            onClose={() => setSeatsOpen(false)}
            onConfirm={handleAddSeats}
          />
        </>
      )}
    </main>
  );
}
