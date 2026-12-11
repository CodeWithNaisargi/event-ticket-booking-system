import { BookingStatus } from '@prisma/client';
import {
  BadRequestError,
  ConflictError,
  ForbiddenError,
  NotFoundError,
} from '../../errors/AppError.js';
import { eventsRepository, EventsRepository } from '../events/events.repository.js';
import {
  bookingsRepository,
  BookingsRepository,
  BookingWithEvent,
} from './bookings.repository.js';

export class BookingsService {
  constructor(
    private readonly bookingsRepo: BookingsRepository = bookingsRepository,
    private readonly eventsRepo: EventsRepository = eventsRepository,
  ) {}

  async getMyBookings(userId: string): Promise<BookingWithEvent[]> {
    return this.bookingsRepo.findUserBookings(userId);
  }

  async getBookingById(userId: string, bookingId: string): Promise<BookingWithEvent> {
    const booking = await this.bookingsRepo.findByIdWithEvent(bookingId);
    if (!booking) {
      throw new NotFoundError('Booking not found');
    }
    if (booking.userId !== userId) {
      throw new ForbiddenError('You can only view your own bookings');
    }
    return booking;
  }

  async getEventBookings(eventId: string) {
    const event = await this.eventsRepo.findById(eventId);
    if (!event) {
      throw new NotFoundError('Event not found');
    }
    return this.bookingsRepo.findEventBookings(eventId);
  }

  async bookTickets(userId: string, eventId: string, tickets: number): Promise<BookingWithEvent> {
    const event = await this.eventsRepo.findById(eventId);
    if (!event) {
      throw new NotFoundError('Event not found');
    }

    const now = new Date();
    if (event.dateTime <= now) {
      throw new BadRequestError('Cannot book tickets for an event that has already started or passed');
    }

    if (tickets > event.seatsAvailable) {
      throw new ConflictError(`Only ${event.seatsAvailable} seat(s) remaining for this event`);
    }

    const totalPrice = Number((event.ticketPrice * tickets).toFixed(2));
    const booking = await this.bookingsRepo.createAtomicBooking({
      userId,
      eventId,
      tickets,
      totalPrice,
      now,
    });

    if (!booking) {
      throw new ConflictError('Not enough seats available to complete this booking');
    }

    return booking;
  }

  async cancelBooking(userId: string, bookingId: string): Promise<BookingWithEvent> {
    const booking = await this.bookingsRepo.findByIdWithEvent(bookingId);
    if (!booking) {
      throw new NotFoundError('Booking not found');
    }

    if (booking.userId !== userId) {
      throw new ForbiddenError('You can only cancel your own bookings');
    }

    if (booking.status === BookingStatus.CANCELLED) {
      throw new ConflictError('This booking has already been cancelled');
    }

    if (booking.event.dateTime <= new Date()) {
      throw new BadRequestError('Cannot cancel a booking after the event has started');
    }

    return this.bookingsRepo.cancelAtomicBooking(booking.id, booking.eventId, booking.tickets);
  }
}

export const bookingsService = new BookingsService();
