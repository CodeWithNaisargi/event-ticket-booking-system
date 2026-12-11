# StagePass — Event Ticket Booking System

StagePass is a full-stack event ticket booking application. Visitors register or sign in, browse upcoming events, reserve seats, and manage their passes. Administrators create and edit events, add seat inventory, and see who has booked.

The backend is **Node.js + TypeScript + Express 5 + Prisma + SQLite**. The frontend is **React 19 + TypeScript + Vite + Tailwind CSS v4**.

## What you can do

- Register and sign in with a JWT. Passwords are hashed with bcrypt.
- Browse upcoming events and filter by name, venue, category, date, and price.
- Book one or more tickets. The seat count drops in the same database transaction, and the total price is stored on the booking.
- Cancel your own booking before the event starts. The seats go back on sale.
- As an admin, create, update, and delete events, add seats, and view the booked-user roster for an event.

Roles are `USER` and `ADMIN`.

## Architecture

The backend is split by feature under `backend/src/modules` (`auth`, `events`, `bookings`). Each module follows **controller → service → repository**:

- Routes apply Zod validation and, where needed, JWT authentication and an admin role check.
- Services hold the booking rules: ticket count must be a positive whole number, you cannot book more seats than are left, you cannot book or cancel after the event has started, and only the owner can cancel.
- Repositories talk to Prisma. Booking and cancellation update seats inside `prisma.$transaction` so the seat count and the booking row stay in sync.
- Errors use a small `AppError` hierarchy and a single error-handling middleware.

The frontend keeps auth state in React context and talks to the API through `frontend/src/api`. Vite proxies `/api` to the backend. Form controls are custom components (`CustomInput`, `CustomSelect`, `CustomDatePicker`, `TicketStepper`, `CustomButton`, `CustomModal`) rather than default browser widgets.

## Prerequisites

- Node.js 22 (this project was run on Node `v22.19.0`)
- npm 10

SQLite is file-based, so you do not need a separate database server.

## Run it locally

Use two terminals. Start the backend first, then the frontend.

### Backend

PowerShell:

```powershell
cd backend
Copy-Item .env.example .env
npm install
npx prisma generate
npx prisma db push
npm run prisma:seed
npm run dev
```

macOS or Linux:

```bash
cd backend
cp .env.example .env
npm install
npx prisma generate
npx prisma db push
npm run prisma:seed
npm run dev
```

The API listens on `http://localhost:4000`. `GET /api/health` returns `{ "success": true, "status": "ok" }`.

`backend/.env.example` sets:

| Variable | Purpose |
| --- | --- |
| `PORT` | API port, default `4000` |
| `DATABASE_URL` | SQLite file, `file:./dev.db` |
| `JWT_SECRET` | Signing secret. Replace it before any shared deployment. It must be at least 16 characters. |
| `JWT_EXPIRES_IN` | Token lifetime, default `7d` |
| `CORS_ORIGIN` | Frontend origin, `http://localhost:5173` |

### Frontend

```powershell
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`. The dev server proxies `/api` to `http://localhost:4000`.

### Demo accounts

Seeded by `npm run prisma:seed`:

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@stagepass.io` | `Admin123!` |
| User | `user@stagepass.io` | `User123!` |

Registration requires a name of at least 2 characters, a valid email, and a password of at least 8 characters.

## API

All event and booking routes require `Authorization: Bearer <token>`.

| Method | Path | Who |
| --- | --- | --- |
| `POST` | `/api/auth/register` | Public |
| `POST` | `/api/auth/login` | Public |
| `GET` | `/api/events` | Signed-in user. Upcoming events only. |
| `GET` | `/api/events/search` | Signed-in user. Query: `name`, `venue`, `category`, `startDate`, `endDate`, `minPrice`, `maxPrice`, `includePast`. |
| `GET` | `/api/events/:id` | Signed-in user |
| `POST` | `/api/events` | Admin |
| `PUT` | `/api/events/:id` | Admin |
| `DELETE` | `/api/events/:id` | Admin |
| `POST` | `/api/events/:id/add-seats` | Admin. Body: `{ "seats": <positive integer> }` |
| `POST` | `/api/events/:id/book` | Signed-in user. Body: `{ "tickets": <positive integer> }` |
| `GET` | `/api/events/:id/bookings` | Admin roster |
| `GET` | `/api/bookings/me` | Signed-in user |
| `GET` | `/api/bookings/:id` | Owner, or admin |
| `POST` | `/api/bookings/:id/cancel` | Owner, before the event starts |

Categories are `CONCERT`, `CONFERENCE`, `SPORTS`, `THEATRE`, and `OTHER`. Booking status is `CONFIRMED` or `CANCELLED`.

## Screenshots

Sign in (`user@stagepass.io` or `admin@stagepass.io`):

![Sign in](docs/screenshots/01-login.png)

Upcoming events, including a sold-out show:

![Upcoming events](docs/screenshots/02-events.png)

Checkout for Midnight Echoes. Payment on this screen is a demo simulation; the booking itself is saved by the API.

![Checkout](docs/screenshots/03-book-ticket.png)

![Booking confirmed](docs/screenshots/04-booking-confirmed.png)

The pass after a successful booking:

![Booking detail](docs/screenshots/05-booking-detail.png)

The signed-in user's bookings:

![My bookings](docs/screenshots/06-my-bookings.png)

Admin event management:

![Admin dashboard](docs/screenshots/07-admin.png)

Event detail with the booked-user roster (admin):

![Event detail](docs/screenshots/08-event-detail.png)

## Tests

```powershell
cd backend
npm test

cd ../frontend
npm test
```

Backend tests use Vitest and Supertest against a separate SQLite file (`file:./test.db`). They do not touch `dev.db`. Frontend tests use Vitest and Testing Library.

### Test report

Run on 11 December 2026 with Node `v22.19.0`.

**Backend** (`cd backend && npm test`) — 3 files, **25 passed**, 0 failed. Duration about 7.8s.

| File | Tests | What they cover |
| --- | --- | --- |
| `tests/auth.test.ts` | 6 | Register and return a JWT; reject a duplicate email; reject an invalid email or a short password; log in; reject a wrong password; reject an unknown user |
| `tests/events.test.ts` | 9 | Admin can create an event; a normal user cannot; duplicate `eventCode` returns 409; list and search require authentication; only upcoming events are listed, by date; search filters name, venue, category, dates, and price; admin update, duplicate code on update, delete, and add-seats |
| `tests/bookings.test.ts` | 10 | Book tickets and decrement seats; reject 0, negative, and fractional ticket counts; reject booking more seats than remain; reject a past event; list only the caller's bookings; cancel restores seats and a second cancel fails; another user gets 403; cancel after the event has started fails; booking detail is owner-only; admin can view the event roster and a normal user cannot |

**Frontend** (`cd frontend && npm test`) — 1 file, **3 passed**, 0 failed. Duration about 2.9s.

| File | Tests | What they cover |
| --- | --- | --- |
| `src/tests/EventCard.test.tsx` | 3 | Renders the event and enables Book for an upcoming event with seats; disables Book when sold out; disables Book when the event has already started |

A second run the same day produced the same result: backend 25 passed, frontend 3 passed.

## My AI Usage

I used **Cursor** with **Grok** on this assessment. I did not use Copilot, ChatGPT, or Gemini for it.

The exported chats are in `prompts/`, unchanged, in the JSONL format Cursor saves:

- `prompts/c68a4194-fdca-4eed-9365-7111f8cdaaca.jsonl` — 11 December 2026, about 9:12 AM. I had unzipped the project and asked Cursor to install the packages and start the backend and the frontend.
- `prompts/9342d971-7531-45d7-a4ae-c7c31d098ca3.jsonl` — 11 December 2026, from about 12:19 PM. I asked Cursor to publish this repository with the assessment README, screenshots, test results, the chat export, and a commit that includes a `Co-authored-by` trailer for Grok. The file is Cursor's own JSONL export, copied as saved.

How that changed the work: Cursor installed dependencies, started both apps, ran the Vitest suites, captured the screenshots in this README, and drafted the setup and API notes from the code that was already in the project. I treated the assistant as a way to check and package the submission, not as a substitute for knowing the booking rules. In an interview I should be able to walk through why a booking uses a transaction, why a non-owner gets 403 on cancel, and how the admin roster is separate from a user's own bookings.

The commit for this submission lists Grok as a co-author because the README, test run, and screenshots were prepared with that assistant.

## Repository

This submission is the public repository [CodeWithNaisargi/event-ticket-booking-system](https://github.com/CodeWithNaisargi/event-ticket-booking-system). It is public so the assessment link can be opened without a GitHub login.
