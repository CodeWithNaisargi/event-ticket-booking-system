import { BookingItem } from '../types/booking';
import { apiRequest } from './client';

export const bookingsApi = {
  book(eventId: string, tickets: number) {
    return apiRequest<BookingItem>(`/api/events/${eventId}/book`, {
      method: 'POST',
      body: JSON.stringify({ tickets }),
    });
  },

  myBookings() {
    return apiRequest<BookingItem[]>('/api/bookings/me');
  },

  getById(bookingId: string) {
    return apiRequest<BookingItem>(`/api/bookings/${bookingId}`);
  },

  cancel(bookingId: string) {
    return apiRequest<BookingItem>(`/api/bookings/${bookingId}/cancel`, {
      method: 'POST',
    });
  },
};
