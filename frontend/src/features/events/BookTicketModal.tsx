import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CalendarDays,
  CheckCircle2,
  CreditCard,
  Loader2,
  MapPin,
  RotateCcw,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { ApiError } from '../../api/client';
import { CustomButton } from '../../components/ui/CustomButton';
import { CustomModal } from '../../components/ui/CustomModal';
import { TicketStepper } from '../../components/ui/TicketStepper';
import { BookingItem } from '../../types/booking';
import { EventItem } from '../../types/event';

type PaymentStage = 'checkout' | 'processing' | 'success' | 'failed';

interface BookTicketModalProps {
  event: EventItem | null;
  onClose: () => void;
  onConfirm: (eventId: string, tickets: number) => Promise<BookingItem>;
}

export function BookTicketModal({ event, onClose, onConfirm }: BookTicketModalProps) {
  const navigate = useNavigate();
  const [tickets, setTickets] = useState(1);
  const [stage, setStage] = useState<PaymentStage>('checkout');
  const [simulateOutcome, setSimulateOutcome] = useState<'success' | 'failed'>('success');
  const [errorMessage, setErrorMessage] = useState('');
  const [createdBooking, setCreatedBooking] = useState<BookingItem | null>(null);

  useEffect(() => {
    setTickets(1);
    setStage('checkout');
    setSimulateOutcome('success');
    setErrorMessage('');
    setCreatedBooking(null);
  }, [event?.id]);

  if (!event) return null;

  const total = (event.ticketPrice * tickets).toFixed(2);

  const handlePayAndBook = async () => {
    setStage('processing');
    setErrorMessage('');

    await new Promise((resolve) => setTimeout(resolve, 1100));

    if (simulateOutcome === 'failed') {
      setErrorMessage('Card declined by issuer (Simulated Failure). No seats were reserved.');
      setStage('failed');
      return;
    }

    try {
      const booking = await onConfirm(event.id, tickets);
      setCreatedBooking(booking);
      setStage('success');
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Payment or booking failed';
      setErrorMessage(msg);
      setStage('failed');
    }
  };

  return (
    <CustomModal
      open={Boolean(event)}
      onClose={stage === 'processing' ? () => {} : onClose}
      title={
        stage === 'checkout'
          ? 'Checkout & Reserve'
          : stage === 'processing'
            ? 'Authorizing Payment'
            : stage === 'success'
              ? 'Payment Confirmed'
              : 'Payment Declined'
      }
      subtitle={event.eventCode}
    >
      {stage === 'checkout' && (
        <div className="space-y-5">
          <div className="rounded-xl bg-[#11141B] border border-white/[0.08] p-4 space-y-2">
            <h3 className="font-bold text-[#F3F4F6] text-base">{event.name}</h3>
            <div className="flex flex-wrap gap-4 text-xs text-[#9CA3AF]">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#E86A33]" />
                {event.venue}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays className="w-3.5 h-3.5 text-[#E86A33]" />
                {new Date(event.dateTime).toLocaleString()}
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <TicketStepper
              label="Number of Tickets"
              value={tickets}
              min={1}
              max={event.seatsAvailable}
              onChange={setTickets}
            />
            <div className="text-right">
              <span className="block text-xs uppercase tracking-wider text-[#9CA3AF]">Total</span>
              <span className="font-mono text-2xl font-bold text-white">${total}</span>
            </div>
          </div>

          {/* Dummy Payment Card & Outcome Simulator */}
          <div className="rounded-xl bg-[#11141B] border border-white/[0.08] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-[#E86A33]/15 border border-[#E86A33]/30 flex items-center justify-center text-[#F27D49]">
                  <CreditCard className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-[#F3F4F6]">StagePass Demo Card</p>
                  <p className="font-mono text-[11px] text-[#9CA3AF]">•••• •••• •••• 4242</p>
                </div>
              </div>
              <ShieldCheck className="w-4 h-4 text-[#2DD4BF]" />
            </div>

            <div className="pt-2 border-t border-white/[0.06] flex items-center justify-between gap-2">
              <span className="text-[11px] uppercase tracking-wider text-[#9CA3AF]">
                Payment Simulation
              </span>
              <div className="inline-flex rounded-lg bg-[#161A23] p-0.5 border border-white/10">
                <button
                  type="button"
                  onClick={() => setSimulateOutcome('success')}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-medium cursor-pointer transition-colors ${
                    simulateOutcome === 'success'
                      ? 'bg-[#2DD4BF]/20 text-[#2DD4BF]'
                      : 'text-[#9CA3AF] hover:text-white'
                  }`}
                >
                  Success
                </button>
                <button
                  type="button"
                  onClick={() => setSimulateOutcome('failed')}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-medium cursor-pointer transition-colors ${
                    simulateOutcome === 'failed'
                      ? 'bg-[#F43F5E]/20 text-[#FB7185]'
                      : 'text-[#9CA3AF] hover:text-white'
                  }`}
                >
                  Fail
                </button>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2.5 pt-1">
            <CustomButton variant="secondary" onClick={onClose}>
              Cancel
            </CustomButton>
            <CustomButton
              variant="primary"
              onClick={handlePayAndBook}
              icon={<CreditCard className="w-4 h-4" />}
            >
              Pay ${total} & Book
            </CustomButton>
          </div>
        </div>
      )}

      {stage === 'processing' && (
        <div className="py-10 flex flex-col items-center text-center space-y-4">
          <div className="relative w-16 h-16 flex items-center justify-center">
            <div className="absolute inset-0 rounded-full border-2 border-[#E86A33]/30 animate-ping" />
            <div className="w-14 h-14 rounded-full bg-[#E86A33]/15 border border-[#E86A33]/40 flex items-center justify-center">
              <Loader2 className="w-7 h-7 text-[#F27D49] animate-spin" />
            </div>
          </div>
          <div>
            <h3 className="text-base font-bold text-white">Processing Payment...</h3>
            <p className="text-xs text-[#9CA3AF] mt-1">
              Charging <span className="font-mono text-white">${total}</span> for {tickets}{' '}
              {tickets === 1 ? 'ticket' : 'tickets'}
            </p>
          </div>
        </div>
      )}

      {stage === 'success' && (
        <div className="py-6 flex flex-col items-center text-center space-y-5">
          <div className="relative w-16 h-16 flex items-center justify-center animate-check-pop">
            <div className="absolute inset-0 rounded-full bg-[#2DD4BF]/20 blur-md" />
            <div className="w-16 h-16 rounded-full bg-[#2DD4BF]/15 border border-[#2DD4BF]/40 flex items-center justify-center">
              <CheckCircle2 className="w-9 h-9 text-[#2DD4BF]" />
            </div>
          </div>

          <div className="space-y-1">
            <h3 className="text-lg font-extrabold text-white">Booking Confirmed!</h3>
            <p className="text-xs text-[#9CA3AF]">
              Paid <span className="font-mono text-[#2DD4BF]">${total}</span> · {tickets}{' '}
              {tickets === 1 ? 'ticket' : 'tickets'} reserved for {event.name}
            </p>
            {createdBooking && (
              <p className="font-mono text-[11px] text-[#6B7280] pt-1">
                Ref: {createdBooking.id.slice(0, 8).toUpperCase()}
              </p>
            )}
          </div>

          <div className="flex items-center gap-3 w-full pt-2">
            <CustomButton variant="secondary" className="flex-1" onClick={onClose}>
              Done
            </CustomButton>
            {createdBooking && (
              <CustomButton
                variant="primary"
                className="flex-1"
                onClick={() => {
                  onClose();
                  navigate(`/bookings/${createdBooking.id}`);
                }}
              >
                View Pass Details
              </CustomButton>
            )}
          </div>
        </div>
      )}

      {stage === 'failed' && (
        <div className="py-6 flex flex-col items-center text-center space-y-5 animate-decline-shake">
          <div className="relative w-16 h-16 flex items-center justify-center">
            <div className="absolute inset-0 rounded-full bg-[#F43F5E]/20 blur-md" />
            <div className="w-16 h-16 rounded-full bg-[#F43F5E]/15 border border-[#F43F5E]/40 flex items-center justify-center">
              <XCircle className="w-9 h-9 text-[#FB7185]" />
            </div>
          </div>

          <div className="space-y-1">
            <h3 className="text-lg font-extrabold text-white">Payment Failed</h3>
            <p className="text-xs text-[#FB7185] max-w-sm">{errorMessage}</p>
          </div>

          <div className="flex items-center gap-3 w-full pt-2">
            <CustomButton variant="secondary" className="flex-1" onClick={onClose}>
              Close
            </CustomButton>
            <CustomButton
              variant="primary"
              className="flex-1"
              onClick={() => setStage('checkout')}
              icon={<RotateCcw className="w-4 h-4" />}
            >
              Try Again
            </CustomButton>
          </div>
        </div>
      )}
    </CustomModal>
  );
}
