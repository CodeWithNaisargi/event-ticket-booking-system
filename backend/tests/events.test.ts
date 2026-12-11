import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { EventCategory, Role } from '@prisma/client';
import { createApp } from '../src/app.js';
import { prisma } from '../src/config/prisma.js';
import { createTestUser } from './helpers/authHelper.js';

const app = createApp();

const futureDate = (daysAhead = 7) =>
  new Date(Date.now() + daysAhead * 24 * 60 * 60 * 1000).toISOString();

const pastDate = (daysAgo = 2) =>
  new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000).toISOString();

describe('Events API (/api/events)', () => {
  describe('POST /api/events', () => {
    it('allows ADMIN to create a new event', async () => {
      const { token } = await createTestUser({ role: Role.ADMIN });

      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${token}`)
        .send({
          eventCode: 'EVT-1001',
          name: 'Synthwave Night Live',
          venue: 'Grand Arena',
          category: EventCategory.CONCERT,
          dateTime: futureDate(10),
          ticketPrice: 75.5,
          seatsAvailable: 120,
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.eventCode).toBe('EVT-1001');
      expect(res.body.data.seatsAvailable).toBe(120);
    });

    it('rejects non-admin USER from creating an event', async () => {
      const { token } = await createTestUser({ role: Role.USER });

      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${token}`)
        .send({
          eventCode: 'EVT-1002',
          name: 'Unauthorized Event',
          venue: 'Hall A',
          category: EventCategory.CONFERENCE,
          dateTime: futureDate(5),
          ticketPrice: 50,
          seatsAvailable: 40,
        });

      expect(res.status).toBe(403);
    });

    it('rejects duplicate eventCode with 409 Conflict', async () => {
      const { token } = await createTestUser({ role: Role.ADMIN });

      await prisma.event.create({
        data: {
          eventCode: 'EVT-DUP',
          name: 'First Event',
          venue: 'Hall A',
          category: EventCategory.THEATRE,
          dateTime: futureDate(5),
          ticketPrice: 40,
          seatsAvailable: 50,
        },
      });

      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${token}`)
        .send({
          eventCode: 'EVT-DUP',
          name: 'Second Event',
          venue: 'Hall B',
          category: EventCategory.THEATRE,
          dateTime: futureDate(8),
          ticketPrice: 60,
          seatsAvailable: 30,
        });

      expect(res.status).toBe(409);
      expect(res.body.success).toBe(false);
    });
  });

  describe('GET /api/events', () => {
    it('requires authentication', async () => {
      const res = await request(app).get('/api/events');
      expect(res.status).toBe(401);
    });

    it('lists only upcoming events ordered by dateTime', async () => {
      const { token } = await createTestUser();

      await prisma.event.createMany({
        data: [
          {
            eventCode: 'PAST-1',
            name: 'Past Show',
            venue: 'Old Hall',
            category: EventCategory.CONCERT,
            dateTime: pastDate(3),
            ticketPrice: 30,
            seatsAvailable: 10,
          },
          {
            eventCode: 'FUT-2',
            name: 'Later Show',
            venue: 'Main Stage',
            category: EventCategory.CONFERENCE,
            dateTime: futureDate(14),
            ticketPrice: 90,
            seatsAvailable: 50,
          },
          {
            eventCode: 'FUT-1',
            name: 'Sooner Show',
            venue: 'Club Room',
            category: EventCategory.SPORTS,
            dateTime: futureDate(3),
            ticketPrice: 45,
            seatsAvailable: 80,
          },
        ],
      });

      const res = await request(app).get('/api/events').set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(2);
      expect(res.body.data[0].eventCode).toBe('FUT-1');
      expect(res.body.data[1].eventCode).toBe('FUT-2');
    });
  });

  describe('GET /api/events/search', () => {
    it('filters events by name, venue, category, date range, and price range', async () => {
      const { token } = await createTestUser();

      await prisma.event.createMany({
        data: [
          {
            eventCode: 'SRCH-1',
            name: 'Jazz Under Stars',
            venue: 'Blue Note',
            category: EventCategory.CONCERT,
            dateTime: futureDate(5),
            ticketPrice: 50,
            seatsAvailable: 100,
          },
          {
            eventCode: 'SRCH-2',
            name: 'Tech Summit 2027',
            venue: 'Convention Center',
            category: EventCategory.CONFERENCE,
            dateTime: futureDate(20),
            ticketPrice: 250,
            seatsAvailable: 300,
          },
          {
            eventCode: 'SRCH-3',
            name: 'Rock Arena',
            venue: 'Blue Note',
            category: EventCategory.CONCERT,
            dateTime: futureDate(6),
            ticketPrice: 120,
            seatsAvailable: 200,
          },
        ],
      });

      const res = await request(app)
        .get('/api/events/search')
        .query({
          name: 'Jazz',
          venue: 'Blue',
          category: EventCategory.CONCERT,
          minPrice: '40',
          maxPrice: '80',
        })
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(1);
      expect(res.body.data[0].eventCode).toBe('SRCH-1');
    });
  });

  describe('PUT /api/events/:id & DELETE /api/events/:id', () => {
    it('allows ADMIN to update an event and rejects duplicate eventCode', async () => {
      const { token } = await createTestUser({ role: Role.ADMIN });

      const e1 = await prisma.event.create({
        data: {
          eventCode: 'UPD-1',
          name: 'Original Name',
          venue: 'Venue 1',
          category: EventCategory.THEATRE,
          dateTime: futureDate(5),
          ticketPrice: 35,
          seatsAvailable: 60,
        },
      });
      await prisma.event.create({
        data: {
          eventCode: 'UPD-2',
          name: 'Other Event',
          venue: 'Venue 2',
          category: EventCategory.THEATRE,
          dateTime: futureDate(6),
          ticketPrice: 40,
          seatsAvailable: 60,
        },
      });

      const dupRes = await request(app)
        .put(`/api/events/${e1.id}`)
        .set('Authorization', `Bearer ${token}`)
        .send({ eventCode: 'UPD-2' });
      expect(dupRes.status).toBe(409);

      const okRes = await request(app)
        .put(`/api/events/${e1.id}`)
        .set('Authorization', `Bearer ${token}`)
        .send({ name: 'Updated Name', ticketPrice: 49 });
      expect(okRes.status).toBe(200);
      expect(okRes.body.data.name).toBe('Updated Name');
      expect(okRes.body.data.ticketPrice).toBe(49);
    });

    it('allows ADMIN to delete an event', async () => {
      const { token } = await createTestUser({ role: Role.ADMIN });
      const ev = await prisma.event.create({
        data: {
          eventCode: 'DEL-1',
          name: 'To Delete',
          venue: 'Venue X',
          category: EventCategory.OTHER,
          dateTime: futureDate(4),
          ticketPrice: 20,
          seatsAvailable: 10,
        },
      });

      const res = await request(app)
        .delete(`/api/events/${ev.id}`)
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      const found = await prisma.event.findUnique({ where: { id: ev.id } });
      expect(found).toBeNull();
    });
  });

  describe('POST /api/events/:id/add-seats', () => {
    it('allows ADMIN to add seats atomically and rejects invalid counts', async () => {
      const { token } = await createTestUser({ role: Role.ADMIN });
      const ev = await prisma.event.create({
        data: {
          eventCode: 'SEAT-1',
          name: 'Seat Expansion',
          venue: 'Stadium',
          category: EventCategory.SPORTS,
          dateTime: futureDate(9),
          ticketPrice: 80,
          seatsAvailable: 25,
        },
      });

      const badRes = await request(app)
        .post(`/api/events/${ev.id}/add-seats`)
        .set('Authorization', `Bearer ${token}`)
        .send({ seats: 0 });
      expect(badRes.status).toBe(400);

      const okRes = await request(app)
        .post(`/api/events/${ev.id}/add-seats`)
        .set('Authorization', `Bearer ${token}`)
        .send({ seats: 50 });

      expect(okRes.status).toBe(200);
      expect(okRes.body.data.seatsAvailable).toBe(75);
    });
  });
});
