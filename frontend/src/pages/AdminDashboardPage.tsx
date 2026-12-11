import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Edit3, Plus, PlusCircle, Trash2 } from 'lucide-react';
import { ApiError } from '../api/client';
import { eventsApi } from '../api/events.api';
import { CustomButton } from '../components/ui/CustomButton';
import { CategoryBadge } from '../components/ui/StatusBadge';
import { useToast } from '../components/ui/ToastProvider';
import { AddSeatsModal } from '../features/admin/AddSeatsModal';
import { EventFormModal } from '../features/admin/EventFormModal';
import { EventItem, EventPayload } from '../types/event';

export function AdminDashboardPage() {
  const { showToast } = useToast();
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<EventItem | null>(null);
  const [seatsTarget, setSeatsTarget] = useState<EventItem | null>(null);

  const loadEvents = useCallback(async () => {
    setLoading(true);
    try {
      const data = await eventsApi.listUpcoming();
      setEvents(data);
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Failed to load events';
      showToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    void loadEvents();
  }, [loadEvents]);

  const handleSaveEvent = async (payload: EventPayload, id?: string) => {
    try {
      if (id) {
        await eventsApi.update(id, payload);
        showToast('Event updated successfully', 'success');
      } else {
        await eventsApi.create(payload);
        showToast('Event created successfully', 'success');
      }
      await loadEvents();
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Failed to save event';
      showToast(msg, 'error');
      throw err;
    }
  };

  const handleDelete = async (event: EventItem) => {
    try {
      await eventsApi.remove(event.id);
      showToast(`Deleted "${event.name}"`, 'info');
      await loadEvents();
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Failed to delete event';
      showToast(msg, 'error');
    }
  };

  const handleAddSeats = async (eventId: string, seats: number) => {
    try {
      await eventsApi.addSeats(eventId, seats);
      showToast(`Added ${seats} seats`, 'success');
      await loadEvents();
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Failed to add seats';
      showToast(msg, 'error');
      throw err;
    }
  };

  const totalSeats = events.reduce((sum, ev) => sum + ev.seatsAvailable, 0);

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-mono uppercase tracking-widest text-[#F27D49]">
            Organizer Console
          </span>
          <h1 className="mt-1 text-3xl font-extrabold text-white">Event Management</h1>
        </div>

        <CustomButton
          variant="primary"
          onClick={() => {
            setEditingEvent(null);
            setFormOpen(true);
          }}
          icon={<Plus className="w-4 h-4" />}
        >
          New Event
        </CustomButton>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-[#161A23] border border-white/[0.08] p-5">
          <span className="text-xs uppercase tracking-wider text-[#9CA3AF]">Upcoming Events</span>
          <p className="mt-2 font-mono text-3xl font-bold text-white">{events.length}</p>
        </div>
        <div className="rounded-2xl bg-[#161A23] border border-white/[0.08] p-5">
          <span className="text-xs uppercase tracking-wider text-[#9CA3AF]">Open Seat Inventory</span>
          <p className="mt-2 font-mono text-3xl font-bold text-[#2DD4BF]">{totalSeats}</p>
        </div>
        <div className="rounded-2xl bg-[#161A23] border border-white/[0.08] p-5">
          <span className="text-xs uppercase tracking-wider text-[#9CA3AF]">Sold Out Events</span>
          <p className="mt-2 font-mono text-3xl font-bold text-[#FB7185]">
            {events.filter((e) => e.seatsAvailable === 0).length}
          </p>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-2xl bg-[#161A23] border border-white/[0.08] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/[0.07] bg-[#11141B] text-[11px] font-mono uppercase tracking-wider text-[#9CA3AF]">
                <th className="py-3.5 px-5">Code</th>
                <th className="py-3.5 px-5">Event & Venue</th>
                <th className="py-3.5 px-5">Category</th>
                <th className="py-3.5 px-5">Date</th>
                <th className="py-3.5 px-5">Price</th>
                <th className="py-3.5 px-5">Seats</th>
                <th className="py-3.5 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06] text-sm">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-[#9CA3AF]">
                    Loading events...
                  </td>
                </tr>
              ) : events.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-[#9CA3AF]">
                    No upcoming events. Create one to get started.
                  </td>
                </tr>
              ) : (
                events.map((ev) => (
                  <tr key={ev.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="py-4 px-5 font-mono text-xs text-[#F27D49]">{ev.eventCode}</td>
                    <td className="py-4 px-5">
                      <Link
                        to={`/events/${ev.id}`}
                        className="font-semibold text-[#F3F4F6] hover:text-[#F27D49] transition-colors"
                      >
                        {ev.name}
                      </Link>
                      <div className="text-xs text-[#9CA3AF]">{ev.venue}</div>
                    </td>
                    <td className="py-4 px-5">
                      <CategoryBadge category={ev.category} />
                    </td>
                    <td className="py-4 px-5 text-xs text-[#D1D5DB]">
                      {new Date(ev.dateTime).toLocaleDateString()}
                    </td>
                    <td className="py-4 px-5 font-mono text-white">${ev.ticketPrice.toFixed(2)}</td>
                    <td className="py-4 px-5 font-mono">
                      <span className={ev.seatsAvailable === 0 ? 'text-[#FB7185]' : 'text-[#2DD4BF]'}>
                        {ev.seatsAvailable}
                      </span>
                    </td>
                    <td className="py-4 px-5">
                      <div className="flex items-center justify-end gap-1.5">
                        <CustomButton
                          variant="secondary"
                          size="sm"
                          onClick={() => setSeatsTarget(ev)}
                          icon={<PlusCircle className="w-3.5 h-3.5" />}
                        >
                          Seats
                        </CustomButton>
                        <CustomButton
                          variant="ghost"
                          size="sm"
                          aria-label={`Edit ${ev.name}`}
                          onClick={() => {
                            setEditingEvent(ev);
                            setFormOpen(true);
                          }}
                          icon={<Edit3 className="w-3.5 h-3.5" />}
                        />
                        <CustomButton
                          variant="danger"
                          size="sm"
                          aria-label={`Delete ${ev.name}`}
                          onClick={() => handleDelete(ev)}
                          icon={<Trash2 className="w-3.5 h-3.5" />}
                        />
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <EventFormModal
        open={formOpen}
        editingEvent={editingEvent}
        onClose={() => setFormOpen(false)}
        onSubmit={handleSaveEvent}
      />

      <AddSeatsModal
        event={seatsTarget}
        onClose={() => setSeatsTarget(null)}
        onConfirm={handleAddSeats}
      />
    </main>
  );
}
