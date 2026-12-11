import { Event, Prisma } from '@prisma/client';
import { prisma } from '../../config/prisma.js';
import { CreateEventInput, SearchEventsQuery, UpdateEventInput } from './events.schema.js';

export class EventsRepository {
  async findById(id: string): Promise<Event | null> {
    return prisma.event.findUnique({ where: { id } });
  }

  async findByCode(eventCode: string): Promise<Event | null> {
    return prisma.event.findUnique({ where: { eventCode } });
  }

  async findUpcoming(now: Date): Promise<Event[]> {
    return prisma.event.findMany({
      where: { dateTime: { gt: now } },
      orderBy: { dateTime: 'asc' },
    });
  }

  async search(filters: SearchEventsQuery, now: Date): Promise<Event[]> {
    const where: Prisma.EventWhereInput = {};

    if (filters.includePast !== 'true') {
      where.dateTime = { gt: now };
    }
    if (filters.name) {
      where.name = { contains: filters.name };
    }
    if (filters.venue) {
      where.venue = { contains: filters.venue };
    }
    if (filters.category) {
      where.category = filters.category;
    }
    if (filters.startDate || filters.endDate) {
      const existing = (where.dateTime as Prisma.DateTimeFilter) ?? {};
      where.dateTime = {
        ...existing,
        ...(filters.startDate ? { gte: filters.startDate } : {}),
        ...(filters.endDate ? { lte: filters.endDate } : {}),
      };
    }
    if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
      where.ticketPrice = {
        ...(filters.minPrice !== undefined ? { gte: filters.minPrice } : {}),
        ...(filters.maxPrice !== undefined ? { lte: filters.maxPrice } : {}),
      };
    }

    return prisma.event.findMany({
      where,
      orderBy: { dateTime: 'asc' },
    });
  }

  async create(data: CreateEventInput): Promise<Event> {
    return prisma.event.create({ data });
  }

  async update(id: string, data: UpdateEventInput): Promise<Event> {
    return prisma.event.update({ where: { id }, data });
  }

  async delete(id: string): Promise<void> {
    await prisma.event.delete({ where: { id } });
  }

  async addSeats(id: string, seats: number): Promise<Event> {
    return prisma.event.update({
      where: { id },
      data: { seatsAvailable: { increment: seats } },
    });
  }
}

export const eventsRepository = new EventsRepository();
