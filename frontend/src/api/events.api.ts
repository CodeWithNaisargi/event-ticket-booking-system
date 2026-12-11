import { EventBookingAttendee } from '../types/booking';
import { EventItem, EventPayload, EventSearchParams } from '../types/event';
import { apiRequest } from './client';

export const eventsApi = {
  listUpcoming() {
    return apiRequest<EventItem[]>('/api/events');
  },

  getById(id: string) {
    return apiRequest<EventItem>(`/api/events/${id}`);
  },

  getEventBookings(id: string) {
    return apiRequest<EventBookingAttendee[]>(`/api/events/${id}/bookings`);
  },

  search(params: EventSearchParams) {
    const search = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== '') {
        search.set(key, String(value));
      }
    });
    const qs = search.toString();
    return apiRequest<EventItem[]>(qs ? `/api/events/search?${qs}` : '/api/events');
  },

  create(payload: EventPayload) {
    return apiRequest<EventItem>('/api/events', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  update(id: string, payload: Partial<EventPayload>) {
    return apiRequest<EventItem>(`/api/events/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  remove(id: string) {
    return apiRequest<{ deleted: boolean }>(`/api/events/${id}`, {
      method: 'DELETE',
    });
  },

  addSeats(id: string, seats: number) {
    return apiRequest<EventItem>(`/api/events/${id}/add-seats`, {
      method: 'POST',
      body: JSON.stringify({ seats }),
    });
  },
};
