import { Request, Response } from 'express';
import { eventsService } from './events.service.js';
import { SearchEventsQuery } from './events.schema.js';

export class EventsController {
  async listUpcoming(_req: Request, res: Response): Promise<void> {
    const events = await eventsService.listUpcoming();
    res.json({ success: true, data: events });
  }

  async search(_req: Request, res: Response): Promise<void> {
    const query = (res.locals.query ?? {}) as SearchEventsQuery;
    const events = await eventsService.searchEvents(query);
    res.json({ success: true, data: events });
  }

  async getById(req: Request, res: Response): Promise<void> {
    const event = await eventsService.getEventById(String(req.params.id));
    res.json({ success: true, data: event });
  }

  async create(req: Request, res: Response): Promise<void> {
    const event = await eventsService.createEvent(req.body);
    res.status(201).json({ success: true, data: event });
  }

  async update(req: Request, res: Response): Promise<void> {
    const event = await eventsService.updateEvent(String(req.params.id), req.body);
    res.json({ success: true, data: event });
  }

  async remove(req: Request, res: Response): Promise<void> {
    await eventsService.deleteEvent(String(req.params.id));
    res.json({ success: true, data: { deleted: true } });
  }

  async addSeats(req: Request, res: Response): Promise<void> {
    const event = await eventsService.addSeats(String(req.params.id), req.body.seats);
    res.json({ success: true, data: event });
  }
}

export const eventsController = new EventsController();
