import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware.js';
import { bookingsController } from './bookings.controller.js';

export const bookingsRouter = Router();

bookingsRouter.use(authenticate);

bookingsRouter.get('/me', (req, res) => bookingsController.myBookings(req, res));
bookingsRouter.get('/:id', (req, res) => bookingsController.getById(req, res));
bookingsRouter.post('/:id/cancel', (req, res) => bookingsController.cancel(req, res));
