import { FormEvent, useEffect, useState } from 'react';
import { CustomButton } from '../../components/ui/CustomButton';
import { CustomDatePicker } from '../../components/ui/CustomDatePicker';
import { CustomInput } from '../../components/ui/CustomInput';
import { CustomModal } from '../../components/ui/CustomModal';
import { CustomSelect } from '../../components/ui/CustomSelect';
import { EventCategory, EventItem, EventPayload } from '../../types/event';

interface EventFormModalProps {
  open: boolean;
  editingEvent: EventItem | null;
  onClose: () => void;
  onSubmit: (payload: EventPayload, id?: string) => Promise<void>;
}

const CATEGORY_OPTIONS: Array<{ value: EventCategory; label: string }> = [
  { value: 'CONCERT', label: 'Concert' },
  { value: 'CONFERENCE', label: 'Conference' },
  { value: 'SPORTS', label: 'Sports' },
  { value: 'THEATRE', label: 'Theatre' },
  { value: 'OTHER', label: 'Other' },
];

export function EventFormModal({ open, editingEvent, onClose, onSubmit }: EventFormModalProps) {
  const [eventCode, setEventCode] = useState('');
  const [name, setName] = useState('');
  const [venue, setVenue] = useState('');
  const [category, setCategory] = useState<EventCategory>('CONCERT');
  const [dateTime, setDateTime] = useState('');
  const [ticketPrice, setTicketPrice] = useState('50');
  const [seatsAvailable, setSeatsAvailable] = useState('100');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (editingEvent) {
      setEventCode(editingEvent.eventCode);
      setName(editingEvent.name);
      setVenue(editingEvent.venue);
      setCategory(editingEvent.category);
      setDateTime(editingEvent.dateTime);
      setTicketPrice(String(editingEvent.ticketPrice));
      setSeatsAvailable(String(editingEvent.seatsAvailable));
    } else {
      const nextWeek = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
      nextWeek.setHours(19, 30, 0, 0);
      setEventCode('');
      setName('');
      setVenue('');
      setCategory('CONCERT');
      setDateTime(nextWeek.toISOString());
      setTicketPrice('50');
      setSeatsAvailable('100');
    }
  }, [editingEvent, open]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await onSubmit(
        {
          eventCode: eventCode.trim().toUpperCase(),
          name: name.trim(),
          venue: venue.trim(),
          category,
          dateTime,
          ticketPrice: Number(ticketPrice),
          seatsAvailable: Number(seatsAvailable),
        },
        editingEvent?.id,
      );
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <CustomModal
      open={open}
      onClose={onClose}
      title={editingEvent ? 'Edit Event' : 'Create New Event'}
      subtitle={editingEvent ? `Updating ${editingEvent.eventCode}` : 'Publish an upcoming event'}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <CustomInput
            label="Event Code"
            placeholder="EVT-2027-01"
            mono
            required
            value={eventCode}
            onChange={(e) => setEventCode(e.target.value)}
          />
          <CustomSelect
            label="Category"
            value={category}
            options={CATEGORY_OPTIONS}
            onChange={setCategory}
          />
        </div>

        <CustomInput
          label="Event Name"
          placeholder="Midnight Synthwave Live"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <CustomInput
          label="Venue"
          placeholder="The Foundry Hall, San Francisco"
          required
          value={venue}
          onChange={(e) => setVenue(e.target.value)}
        />

        <CustomDatePicker
          label="Date & Time"
          value={dateTime}
          onChange={setDateTime}
          includeTime
        />

        <div className="grid grid-cols-2 gap-4">
          <CustomInput
            label="Ticket Price ($)"
            mono
            required
            value={ticketPrice}
            onChange={(e) => setTicketPrice(e.target.value.replace(/[^0-9.]/g, ''))}
          />
          <CustomInput
            label="Seats Available"
            mono
            required
            value={seatsAvailable}
            onChange={(e) => setSeatsAvailable(e.target.value.replace(/[^0-9]/g, ''))}
          />
        </div>

        <div className="flex justify-end gap-2.5 pt-2">
          <CustomButton variant="secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </CustomButton>
          <CustomButton type="submit" variant="primary" loading={submitting}>
            {editingEvent ? 'Save Changes' : 'Create Event'}
          </CustomButton>
        </div>
      </form>
    </CustomModal>
  );
}
