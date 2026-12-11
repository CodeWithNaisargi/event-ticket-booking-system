import bcrypt from 'bcryptjs';
import { EventCategory, PrismaClient, Role } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const adminPasswordHash = await bcrypt.hash('Admin123!', 10);
  const userPasswordHash = await bcrypt.hash('User123!', 10);

  await prisma.user.upsert({
    where: { email: 'admin@stagepass.io' },
    update: {},
    create: {
      name: 'Maya Lin (Admin)',
      email: 'admin@stagepass.io',
      passwordHash: adminPasswordHash,
      role: Role.ADMIN,
    },
  });

  await prisma.user.upsert({
    where: { email: 'user@stagepass.io' },
    update: {},
    create: {
      name: 'Jordan Vance',
      email: 'user@stagepass.io',
      passwordHash: userPasswordHash,
      role: Role.USER,
    },
  });

  const daysFromNow = (days: number, hour = 19) => {
    const d = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
    d.setHours(hour, 30, 0, 0);
    return d;
  };

  const sampleEvents = [
    {
      eventCode: 'CON-2027-01',
      name: 'Midnight Echoes: Analog Synth Live',
      venue: 'The Foundry Hall, San Francisco',
      category: EventCategory.CONCERT,
      dateTime: daysFromNow(5, 20),
      ticketPrice: 78,
      seatsAvailable: 84,
    },
    {
      eventCode: 'CNF-2027-02',
      name: 'Systems & Craft Engineering Summit',
      venue: 'Moscone West, San Francisco',
      category: EventCategory.CONFERENCE,
      dateTime: daysFromNow(12, 9),
      ticketPrice: 240,
      seatsAvailable: 160,
    },
    {
      eventCode: 'SPT-2027-03',
      name: 'Pacific Coast Championship Final',
      venue: 'Bayfront Stadium, Oakland',
      category: EventCategory.SPORTS,
      dateTime: daysFromNow(8, 17),
      ticketPrice: 95,
      seatsAvailable: 12,
    },
    {
      eventCode: 'THR-2027-04',
      name: 'The Glass Meridian — Premier Run',
      venue: 'Orpheum Theatre, Downtown',
      category: EventCategory.THEATRE,
      dateTime: daysFromNow(15, 19),
      ticketPrice: 62,
      seatsAvailable: 45,
    },
    {
      eventCode: 'CON-2027-05',
      name: 'Solstice Chamber Quartet',
      venue: 'Conservatory Atrium',
      category: EventCategory.CONCERT,
      dateTime: daysFromNow(3, 20),
      ticketPrice: 54,
      seatsAvailable: 0,
    },
    {
      eventCode: 'OTH-2027-06',
      name: 'Independent Film & Sound Showcase',
      venue: 'Roxie Studio, Mission',
      category: EventCategory.OTHER,
      dateTime: daysFromNow(21, 18),
      ticketPrice: 35,
      seatsAvailable: 70,
    },
  ];

  for (const ev of sampleEvents) {
    await prisma.event.upsert({
      where: { eventCode: ev.eventCode },
      update: {},
      create: ev,
    });
  }

  console.log('Seeded users and events successfully.');
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
