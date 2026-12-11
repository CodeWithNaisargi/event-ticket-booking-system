import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { EventCard } from '../features/events/EventCard';
import { EventItem } from '../types/event';

const baseEvent: EventItem = {
  id: 'evt-1',
  eventCode: 'CON-2027-01',
  name: 'Synthwave Live',
  venue: 'Foundry Hall',
  category: 'CONCERT',
  dateTime: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
  ticketPrice: 75,
  seatsAvailable: 40,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

describe('EventCard', () => {
  it('renders event details and enables Book button for upcoming available event', () => {
    const onBook = vi.fn();
    render(
      <MemoryRouter>
        <EventCard event={baseEvent} onBook={onBook} />
      </MemoryRouter>,
    );

    expect(screen.getByText('Synthwave Live')).toBeInTheDocument();
    expect(screen.getByText('CON-2027-01')).toBeInTheDocument();

    const btn = screen.getByRole('button', { name: /book/i });
    expect(btn).toBeEnabled();
    fireEvent.click(btn);
    expect(onBook).toHaveBeenCalledWith(baseEvent);
  });

  it('disables Book button when event is sold out', () => {
    render(
      <MemoryRouter>
        <EventCard event={{ ...baseEvent, seatsAvailable: 0 }} onBook={vi.fn()} />
      </MemoryRouter>,
    );

    const btn = screen.getByRole('button', { name: /sold out/i });
    expect(btn).toBeDisabled();
  });

  it('disables Book button when event has already started', () => {
    const pastDate = new Date(Date.now() - 60 * 60 * 1000).toISOString();
    render(
      <MemoryRouter>
        <EventCard event={{ ...baseEvent, dateTime: pastDate }} onBook={vi.fn()} />
      </MemoryRouter>,
    );

    const btn = screen.getByRole('button', { name: /started/i });
    expect(btn).toBeDisabled();
  });
});
