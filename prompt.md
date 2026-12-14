# Prompts Used to Build StagePass (Event Ticket Booking System)

This file documents the sequence of prompts used to design, build, refine, and verify the StagePass full-stack Event Ticket Booking System.

---

## 1. Initial Architecture & Full-Stack Specification Prompt

> Design, build, and test a full-stack Event Ticket Booking System.
>
> **Backend API (RESTful)**:
> - Technology: Node.js + TypeScript (Express) with a persistent database (SQLite via Prisma ORM, not in-memory).
> - JWT-based user authentication (`POST /api/auth/register`, `POST /api/auth/login`).
> - Protected Events endpoints:
>   - `POST /api/events` (Admin only)
>   - `GET /api/events` (Upcoming events)
>   - `GET /api/events/search` (Filter by name, venue, category, date range, price range)
>   - `PUT /api/events/:id` (Admin only)
>   - `DELETE /api/events/:id` (Admin only)
>   - `POST /api/events/:id/add-seats` (Admin only)
> - Protected Bookings endpoints:
>   - `POST /api/events/:id/book`
>   - `GET /api/bookings/me`
>   - `POST /api/bookings/:id/cancel` (Owner only, before event starts)
> - Enforce all business rules: unique `eventCode`, integer ticket count `>= 1` and `<= seatsAvailable`, no booking past events, booking price snapshot, no double cancellation, atomic seat updates.
>
> **Frontend Application**:
> - React + TypeScript + Vite + Tailwind CSS.
> - Auth forms, upcoming events dashboard with search & filters, Book button (disabled when sold out or started), My Bookings page with Cancel action, and Admin UI to create/edit/delete events and add seats.
>
> **Engineering Standards**:
> - Create an implementation plan first.
> - Follow Test-Driven Development (Red-Green-Refactor).
> - Keep files small and modular (Controller → Service → Repository pattern, SOLID principles, production practices).

---

## 2. Bespoke Design System & Custom UI Prompt

> Do not use generic AI-generated UI or default browser HTML controls (`<select>`, `<input type="date">`, native number spinners, default scrollbars).
> Build a cohesive, heavily customized design system, color theme, and UI/UX for every small and large component (`CustomSelect`, `CustomDatePicker`, `TicketStepper`, `CustomInput`, `CustomButton`, `CustomModal`, `ToastProvider`).

---

## 3. UI Bugfix & Custom Time Picker Prompts

> Fix the calendar popover clipping inside `CustomModal` (render popovers in a React Portal with viewport-aware flip-up/flip-down positioning).
>
> Replace the fixed preset time slots in `CustomDatePicker` with a custom Hour / Minute / AM-PM control so any exact time can be chosen.

---

## 4. Payment Simulation & Detail Pages Prompt

> - Add an animated dummy payment flow to the booking modal supporting both **Success** and **Failed** outcomes (processing state, animated checkmark on success, shake & decline state on failure).
> - Add a dedicated **Booking Detail Page** (`/bookings/:id`) to view full pass details and cancel eligible bookings.
> - Add a dedicated **Event Detail & Management Page** (`/events/:id`) where admins can view the **Booked Users Roster**, revenue/ticket KPIs, and manage the event.

---

## 5. AI Usage Policy & Documentation Prompt

> Update `README.md` with a detailed **My AI Usage** section explaining which AI tools were used, how they were used, and a reflection on how AI impacted the workflow.
