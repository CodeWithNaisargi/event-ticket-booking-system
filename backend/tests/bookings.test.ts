import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { BookingStatus, EventCategory, Role } from '@prisma/client';
import { createApp } from '../src/app.js';
import { prisma } from '../src/config/prisma.js';
import { createTestUser } from './helpers/authHelper.js';

const app = createApp();

const futureDate = (daysAhead = 7) => new Date(Date.now() + daysAhead * 24 * 60 * 60 * 1000);
const pastDate = (daysAgo = 1) => new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000);

describe('Bookings API (/api/events/:id/book & /api/bookings)', () => {
  describe('POST /api/events/:id/book', () => {
    it('books tickets, decrements seatsAvailable, and snapshots totalPrice', async () => {
      const { token, user } = await createTestUser();
      const event = await prisma.event.create({
        data: {
          eventCode: 'BK-100',
          name: 'Symphony Gala',
          venue: 'Opera House',
          category: EventCategory.CONCERT,
          dateTime: futureDate(10),
          ticketPrice: 65,
          seatsAvailable: 20,
        },
      });

      const res = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${token}`)
        .send({ tickets: 3 });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toMatchObject({
        userId: user.id,
        eventId: event.id,
        tickets: 3,
        totalPrice: 195,
        status: BookingStatus.CONFIRMED,
      });

      const updatedEvent = await prisma.event.findUnique({ where: { id: event.id } });
      expect(updatedEvent?.seatsAvailable).toBe(17);
    });

    it('rejects invalid ticket counts (0, negative, float) without changing seats', async () => {
      const { token } = await createTestUser();
      const event = await prisma.event.create({
        data: {
          eventCode: 'BK-101',
          name: 'Tech Conf',
          venue: 'Expo Hall',
          category: EventCategory.CONFERENCE,
          dateTime: futureDate(5),
          ticketPrice: 100,
          seatsAvailable: 10,
        },
      });

      for (const badTickets of [0, -1, 1.5]) {
        const res = await request(app)
          .post(`/api/events/${event.id}/book`)
          .set('Authorization', `Bearer ${token}`)
          .send({ tickets: badTickets });
        expect(res.status).toBe(400);
      }

      const unchanged = await prisma.event.findUnique({ where: { id: event.id } });
      expect(unchanged?.seatsAvailable).toBe(10);
    });

    it('rejects booking more tickets than seats available without changing seats', async () => {
      const { token } = await createTestUser();
      const event = await prisma.event.create({
        data: {
          eventCode: 'BK-102',
          name: 'Derby Match',
          venue: 'National Stadium',
          category: EventCategory.SPORTS,
          dateTime: futureDate(4),
          ticketPrice: 50,
          seatsAvailable: 2,
        },
      });

      const res = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${token}`)
        .send({ tickets: 5 });

      expect(res.status).toBe(409);
      const unchanged = await prisma.event.findUnique({ where: { id: event.id } });
      expect(unchanged?.seatsAvailable).toBe(2);
    });

    it('rejects booking a past event', async () => {
      const { token } = await createTestUser();
      const pastEvent = await prisma.event.create({
        data: {
          eventCode: 'BK-PAST',
          name: 'Old Show',
          venue: 'Old Hall',
          category: EventCategory.THEATRE,
          dateTime: pastDate(1),
          ticketPrice: 30,
          seatsAvailable: 50,
        },
      });

      const res = await request(app)
        .post(`/api/events/${pastEvent.id}/book`)
        .set('Authorization', `Bearer ${token}`)
        .send({ tickets: 2 });

      expect(res.status).toBe(400);
    });
  });

  describe('GET /api/bookings/me', () => {
    it('returns only the logged-in user bookings with event details', async () => {
      const alice = await createTestUser({ email: 'alice-bk@example.com' });
      const bob = await createTestUser({ email: 'bob-bk@example.com' });

      const event = await prisma.event.create({
        data: {
          eventCode: 'BK-ME',
          name: 'Comedy Night',
          venue: 'Laugh Club',
          category: EventCategory.THEATRE,
          dateTime: futureDate(6),
          ticketPrice: 25,
          seatsAvailable: 40,
        },
      });

      await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${alice.token}`)
        .send({ tickets: 2 });

      await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${bob.token}`)
        .send({ tickets: 1 });

      const res = await request(app)
        .get('/api/bookings/me')
        .set('Authorization', `Bearer ${alice.token}`);

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(1);
      expect(res.body.data[0].tickets).toBe(2);
      expect(res.body.data[0].event.eventCode).toBe('BK-ME');
    });
  });

  describe('POST /api/bookings/:id/cancel', () => {
    it('cancels own booking, restores seats, and rejects double cancellation', async () => {
      const { token } = await createTestUser();
      const event = await prisma.event.create({
        data: {
          eventCode: 'BK-CAN',
          name: 'Indie Fest',
          venue: 'Park Stage',
          category: EventCategory.CONCERT,
          dateTime: futureDate(8),
          ticketPrice: 40,
          seatsAvailable: 30,
        },
      });

      const bookRes = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${token}`)
        .send({ tickets: 4 });

      const bookingId = bookRes.body.data.id;

      const cancelRes = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${token}`);

      expect(cancelRes.status).toBe(200);
      expect(cancelRes.body.data.status).toBe(BookingStatus.CANCELLED);

      const restoredEvent = await prisma.event.findUnique({ where: { id: event.id } });
      expect(restoredEvent?.seatsAvailable).toBe(30);

      const doubleCancel = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${token}`);
      expect(doubleCancel.status).toBe(409);
    });

    it('rejects cancellation by another user with 403', async () => {
      const owner = await createTestUser({ email: 'owner@example.com' });
      const other = await createTestUser({ email: 'other@example.com' });

      const event = await prisma.event.create({
        data: {
          eventCode: 'BK-FORB',
          name: 'Private Gala',
          venue: 'Grand Hall',
          category: EventCategory.OTHER,
          dateTime: futureDate(5),
          ticketPrice: 90,
          seatsAvailable: 15,
        },
      });

      const bookRes = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${owner.token}`)
        .send({ tickets: 1 });

      const res = await request(app)
        .post(`/api/bookings/${bookRes.body.data.id}/cancel`)
        .set('Authorization', `Bearer ${other.token}`);

      expect(res.status).toBe(403);
    });

    it('rejects cancellation after event has started', async () => {
      const { token, user } = await createTestUser();
      const startedEvent = await prisma.event.create({
        data: {
          eventCode: 'BK-STARTED',
          name: 'Started Event',
          venue: 'Arena',
          category: EventCategory.SPORTS,
          dateTime: pastDate(1),
          ticketPrice: 50,
          seatsAvailable: 10,
        },
      });

      const booking = await prisma.booking.create({
        data: {
          userId: user.id,
          eventId: startedEvent.id,
          tickets: 2,
          totalPrice: 100,
          status: BookingStatus.CONFIRMED,
        },
      });

      const res = await request(app)
        .post(`/api/bookings/${booking.id}/cancel`)
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(400);
    });
  });

  describe('Detail endpoints (GET /api/bookings/:id & GET /api/events/:id/bookings)', () => {
    it('returns booking details for owner and rejects other users', async () => {
      const owner = await createTestUser({ email: 'detail-owner@example.com' });
      const other = await createTestUser({ email: 'detail-other@example.com' });
      const event = await prisma.event.create({
        data: {
          eventCode: 'DET-1',
          name: 'Detail Gala',
          venue: 'Main Hall',
          category: EventCategory.CONCERT,
          dateTime: futureDate(5),
          ticketPrice: 55,
          seatsAvailable: 20,
        },
      });

      const bookRes = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${owner.token}`)
        .send({ tickets: 2 });

      const bookingId = bookRes.body.data.id;

      const okRes = await request(app)
        .get(`/api/bookings/${bookingId}`)
        .set('Authorization', `Bearer ${owner.token}`);
      expect(okRes.status).toBe(200);
      expect(okRes.body.data.event.eventCode).toBe('DET-1');

      const forbRes = await request(app)
        .get(`/api/bookings/${bookingId}`)
        .set('Authorization', `Bearer ${other.token}`);
      expect(forbRes.status).toBe(403);
    });

    it('allows ADMIN to view event details and booked users, rejects non-admin', async () => {
      const admin = await createTestUser({ role: Role.ADMIN, email: 'admin-det@example.com' });
      const user = await createTestUser({ role: Role.USER, email: 'user-det@example.com' });
      const event = await prisma.event.create({
        data: {
          eventCode: 'DET-EVT',
          name: 'Admin Roster Show',
          venue: 'Foundry',
          category: EventCategory.CONFERENCE,
          dateTime: futureDate(6),
          ticketPrice: 120,
          seatsAvailable: 30,
        },
      });

      await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${user.token}`)
        .send({ tickets: 3 });

      const eventRes = await request(app)
        .get(`/api/events/${event.id}`)
        .set('Authorization', `Bearer ${user.token}`);
      expect(eventRes.status).toBe(200);
      expect(eventRes.body.data.eventCode).toBe('DET-EVT');

      const forbRoster = await request(app)
        .get(`/api/events/${event.id}/bookings`)
        .set('Authorization', `Bearer ${user.token}`);
      expect(forbRoster.status).toBe(403);

      const okRoster = await request(app)
        .get(`/api/events/${event.id}/bookings`)
        .set('Authorization', `Bearer ${admin.token}`);
      expect(okRoster.status).toBe(200);
      expect(okRoster.body.data).toHaveLength(1);
      expect(okRoster.body.data[0].user.email).toBe('user-det@example.com');
      expect(okRoster.body.data[0].tickets).toBe(3);
    });
  });
});
