import { Request, Response } from 'express';
import { bookingsService } from './bookings.service.js';

export class BookingsController {
  async book(req: Request, res: Response): Promise<void> {
    const booking = await bookingsService.bookTickets(
      req.user!.id,
      String(req.params.id),
      req.body.tickets,
    );
    res.status(201).json({ success: true, data: booking });
  }

  async myBookings(req: Request, res: Response): Promise<void> {
    const bookings = await bookingsService.getMyBookings(req.user!.id);
    res.json({ success: true, data: bookings });
  }

  async getById(req: Request, res: Response): Promise<void> {
    const booking = await bookingsService.getBookingById(req.user!.id, String(req.params.id));
    res.json({ success: true, data: booking });
  }

  async eventBookings(req: Request, res: Response): Promise<void> {
    const bookings = await bookingsService.getEventBookings(String(req.params.id));
    res.json({ success: true, data: bookings });
  }

  async cancel(req: Request, res: Response): Promise<void> {
    const booking = await bookingsService.cancelBooking(req.user!.id, String(req.params.id));
    res.json({ success: true, data: booking });
  }
}

export const bookingsController = new BookingsController();
