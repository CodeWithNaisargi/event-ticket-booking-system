import { Event } from '@prisma/client';
import { ConflictError, NotFoundError } from '../../errors/AppError.js';
import { eventsRepository, EventsRepository } from './events.repository.js';
import { CreateEventInput, SearchEventsQuery, UpdateEventInput } from './events.schema.js';

export class EventsService {
  constructor(private readonly repo: EventsRepository = eventsRepository) {}

  async listUpcoming(): Promise<Event[]> {
    return this.repo.findUpcoming(new Date());
  }

  async searchEvents(query: SearchEventsQuery): Promise<Event[]> {
    return this.repo.search(query, new Date());
  }

  async getEventById(id: string): Promise<Event> {
    return this.ensureExists(id);
  }

  async createEvent(input: CreateEventInput): Promise<Event> {
    const existing = await this.repo.findByCode(input.eventCode);
    if (existing) {
      throw new ConflictError(`Event code "${input.eventCode}" already exists`);
    }
    return this.repo.create(input);
  }

  async updateEvent(id: string, input: UpdateEventInput): Promise<Event> {
    const current = await this.ensureExists(id);

    if (input.eventCode && input.eventCode !== current.eventCode) {
      const conflict = await this.repo.findByCode(input.eventCode);
      if (conflict) {
        throw new ConflictError(`Event code "${input.eventCode}" already exists`);
      }
    }

    return this.repo.update(id, input);
  }

  async deleteEvent(id: string): Promise<void> {
    await this.ensureExists(id);
    await this.repo.delete(id);
  }

  async addSeats(id: string, seats: number): Promise<Event> {
    await this.ensureExists(id);
    return this.repo.addSeats(id, seats);
  }

  private async ensureExists(id: string): Promise<Event> {
    const event = await this.repo.findById(id);
    if (!event) {
      throw new NotFoundError('Event not found');
    }
    return event;
  }
}

export const eventsService = new EventsService();
