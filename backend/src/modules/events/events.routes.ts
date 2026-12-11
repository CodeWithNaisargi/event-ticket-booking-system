import { Router } from 'express';
import { Role } from '@prisma/client';
import { authenticate } from '../../middleware/auth.middleware.js';
import { requireRole } from '../../middleware/role.middleware.js';
import { validate } from '../../middleware/validate.middleware.js';
import { eventsController } from './events.controller.js';
import { bookingsController } from '../bookings/bookings.controller.js';
import { bookTicketsSchema } from '../bookings/bookings.schema.js';
import {
  addSeatsSchema,
  createEventSchema,
  searchEventsQuerySchema,
  updateEventSchema,
} from './events.schema.js';

export const eventsRouter = Router();

eventsRouter.use(authenticate);

eventsRouter.get('/', (req, res) => eventsController.listUpcoming(req, res));

eventsRouter.get('/search', validate({ query: searchEventsQuerySchema }), (req, res) =>
  eventsController.search(req, res),
);

eventsRouter.get('/:id', (req, res) => eventsController.getById(req, res));

eventsRouter.get('/:id/bookings', requireRole(Role.ADMIN), (req, res) =>
  bookingsController.eventBookings(req, res),
);

eventsRouter.post('/', requireRole(Role.ADMIN), validate({ body: createEventSchema }), (req, res) =>
  eventsController.create(req, res),
);

eventsRouter.put('/:id', requireRole(Role.ADMIN), validate({ body: updateEventSchema }), (req, res) =>
  eventsController.update(req, res),
);

eventsRouter.delete('/:id', requireRole(Role.ADMIN), (req, res) =>
  eventsController.remove(req, res),
);

eventsRouter.post(
  '/:id/add-seats',
  requireRole(Role.ADMIN),
  validate({ body: addSeatsSchema }),
  (req, res) => eventsController.addSeats(req, res),
);

eventsRouter.post('/:id/book', validate({ body: bookTicketsSchema }), (req, res) =>
  bookingsController.book(req, res),
);
