import { Booking, BookingStatus, Event } from '@prisma/client';
import { prisma } from '../../config/prisma.js';

export type BookingWithEvent = Booking & { event: Event };
export type BookingWithUser = Booking & {
  user: { id: string; name: string; email: string };
};

export class BookingsRepository {
  async findUserBookings(userId: string): Promise<BookingWithEvent[]> {
    return prisma.booking.findMany({
      where: { userId },
      include: { event: true },
      orderBy: { bookedAt: 'desc' },
    });
  }

  async findEventBookings(eventId: string): Promise<BookingWithUser[]> {
    return prisma.booking.findMany({
      where: { eventId },
      include: {
        user: { select: { id: true, name: true, email: true } },
      },
      orderBy: { bookedAt: 'desc' },
    });
  }

  async findByIdWithEvent(id: string): Promise<BookingWithEvent | null> {
    return prisma.booking.findUnique({
      where: { id },
      include: { event: true },
    });
  }

  /**
   * Atomically decrements event seats (only if enough seats remain) and creates the booking record.
   * Returns null if the conditional seat update affected 0 rows (concurrent oversell).
   */
  async createAtomicBooking(params: {
    userId: string;
    eventId: string;
    tickets: number;
    totalPrice: number;
    now: Date;
  }): Promise<BookingWithEvent | null> {
    return prisma.$transaction(async (tx) => {
      const updated = await tx.event.updateMany({
        where: {
          id: params.eventId,
          seatsAvailable: { gte: params.tickets },
          dateTime: { gt: params.now },
        },
        data: {
          seatsAvailable: { decrement: params.tickets },
        },
      });

      if (updated.count === 0) {
        return null;
      }

      return tx.booking.create({
        data: {
          userId: params.userId,
          eventId: params.eventId,
          tickets: params.tickets,
          totalPrice: params.totalPrice,
          status: BookingStatus.CONFIRMED,
        },
        include: { event: true },
      });
    });
  }

  /**
   * Atomically marks a booking as CANCELLED and returns its tickets to the event.
   */
  async cancelAtomicBooking(bookingId: string, eventId: string, tickets: number): Promise<BookingWithEvent> {
    return prisma.$transaction(async (tx) => {
      const cancelled = await tx.booking.update({
        where: { id: bookingId },
        data: { status: BookingStatus.CANCELLED },
        include: { event: true },
      });

      const updatedEvent = await tx.event.update({
        where: { id: eventId },
        data: { seatsAvailable: { increment: tickets } },
      });

      return { ...cancelled, event: updatedEvent };
    });
  }
}

export const bookingsRepository = new BookingsRepository();
