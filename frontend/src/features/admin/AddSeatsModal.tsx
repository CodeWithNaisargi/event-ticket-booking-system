import { useState } from 'react';
import { PlusCircle } from 'lucide-react';
import { CustomButton } from '../../components/ui/CustomButton';
import { CustomModal } from '../../components/ui/CustomModal';
import { TicketStepper } from '../../components/ui/TicketStepper';
import { EventItem } from '../../types/event';

interface AddSeatsModalProps {
  event: EventItem | null;
  onClose: () => void;
  onConfirm: (eventId: string, seats: number) => Promise<void>;
}

export function AddSeatsModal({ event, onClose, onConfirm }: AddSeatsModalProps) {
  const [seats, setSeats] = useState(25);
  const [submitting, setSubmitting] = useState(false);

  if (!event) return null;

  const handleConfirm = async () => {
    setSubmitting(true);
    try {
      await onConfirm(event.id, seats);
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <CustomModal
      open={Boolean(event)}
      onClose={onClose}
      title="Add Seat Inventory"
      subtitle={`${event.name} (${event.eventCode})`}
    >
      <div className="space-y-5">
        <div className="flex items-center justify-between rounded-xl bg-[#11141B] border border-white/[0.08] p-4">
          <span className="text-sm text-[#9CA3AF]">Current Seats Available</span>
          <span className="font-mono text-lg font-bold text-white">{event.seatsAvailable}</span>
        </div>

        <div className="flex items-center justify-between">
          <TicketStepper
            label="Seats to Add"
            value={seats}
            min={1}
            max={5000}
            onChange={setSeats}
          />
          <div className="text-right">
            <span className="block text-xs uppercase tracking-wider text-[#9CA3AF]">New Total</span>
            <span className="font-mono text-2xl font-bold text-[#2DD4BF]">
              {event.seatsAvailable + seats}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {[10, 25, 50, 100].map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setSeats(preset)}
              className="px-3 py-1 rounded-lg bg-[#11141B] border border-white/10 text-xs font-mono text-[#D1D5DB] hover:border-[#E86A33] hover:text-white cursor-pointer"
            >
              +{preset}
            </button>
          ))}
        </div>

        <div className="flex justify-end gap-2.5 pt-2">
          <CustomButton variant="secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </CustomButton>
          <CustomButton
            variant="primary"
            loading={submitting}
            onClick={handleConfirm}
            icon={<PlusCircle className="w-4 h-4" />}
          >
            Add Seats
          </CustomButton>
        </div>
      </div>
    </CustomModal>
  );
}
