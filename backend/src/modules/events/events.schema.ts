import { EventCategory } from '@prisma/client';
import { z } from 'zod';

export const createEventSchema = z.object({
  eventCode: z.string().trim().min(2, 'Event code is required').max(32).toUpperCase(),
  name: z.string().trim().min(2, 'Event name is required').max(140),
  venue: z.string().trim().min(2, 'Venue is required').max(140),
  category: z.nativeEnum(EventCategory),
  dateTime: z.coerce.date(),
  ticketPrice: z.coerce.number().min(0, 'Ticket price cannot be negative'),
  seatsAvailable: z.coerce.number().int('Seats must be a whole number').min(0),
});

export const updateEventSchema = createEventSchema.partial().refine(
  (data) => Object.keys(data).length > 0,
  { message: 'At least one field must be provided for update' },
);

export const searchEventsQuerySchema = z.object({
  name: z.string().trim().optional(),
  venue: z.string().trim().optional(),
  category: z.nativeEnum(EventCategory).optional(),
  startDate: z.coerce.date().optional(),
  endDate: z.coerce.date().optional(),
  minPrice: z.coerce.number().min(0).optional(),
  maxPrice: z.coerce.number().min(0).optional(),
  includePast: z.enum(['true', 'false']).optional(),
});

export const addSeatsSchema = z.object({
  seats: z.number().int('Seats must be a whole number').min(1, 'Must add at least 1 seat'),
});

export type CreateEventInput = z.infer<typeof createEventSchema>;
export type UpdateEventInput = z.infer<typeof updateEventSchema>;
export type SearchEventsQuery = z.infer<typeof searchEventsQuerySchema>;
export type AddSeatsInput = z.infer<typeof addSeatsSchema>;
