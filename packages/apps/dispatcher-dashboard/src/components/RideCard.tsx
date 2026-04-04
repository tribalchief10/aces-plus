import { useState } from 'react';
import { Ride } from '@aces-plus/types';
import { StatusBadge } from './StatusBadge';

const VANS = ['Black Van', 'Blue Van', 'Backup'];

const NEXT_STATUS: Record<string, { label: string; status: string }[]> = {
  ASSIGNED: [{ label: '🚐 On the Way', status: 'ON_WAY' }],
  ON_WAY:   [{ label: '📍 Arrived at Pickup', status: 'ARRIVED' }],
  ARRIVED:  [{ label: '▶️ Start Ride', status: 'STARTED' }, { label: '🚫 No Show', status: 'NO_SHOW' }],
  STARTED:  [{ label: '✅ Complete Ride', status: 'COMPLETED' }],
};

const QUICK_REPLIES = [
  "Van is on the way",
  "Driver has arrived",
  "Please come to the main entrance",
  "Slight delay, be there shortly",
  "Ride has been assigned",
];

interface Props {
  ride: Ride;
  onAssign: (rideId: string, vehicle: string) => void;
  onStatusUpdate: (rideId: string, status: string) => void;
  onSendMessage: (rideId: string, message: string) => void;
  messages: any[];
  isAssigning: boolean;
}

export const RideCard = ({ ride, onAssign, onStatusUpdate, onSendMessage, messages, isAssigning }: Props) => {
  const [selectedVan, setSelectedVan] = useState('');
  const [chatOpen, setChatOpen] = useState(false);
  const [msgInput, setMsgInput] = useState('');
  const eta = ride.estimated_wait_time_ms ? Math.round(ride.estimated_wait_time_ms / 60000) : null;

  const handleSend = () => {
    if (!msgInput.trim()) return;
    onSendMessage(ride.ride_id, msgInput);
    setMsgInput('');
  };

  const nextActions = NEXT_STATUS[ride.ride_status] ?? [];
  const isActive = ['ASSIGNED','ON_WAY','ARRIVED','STARTED'].includes(ride.ride_status);

  return (
    <div className="card mb-3">
      <div className="flex items-start justify-between mb-2">
        <div>
          <p className="font-semibold text-gray-800 text-sm">{ride.rider_name ?? 'Rider'}</p>
          <p className="text-xs text-gray-500">{new Date(ride.requested_at).toLocaleTimeString()}</p>
        </div>
        <StatusBadge status={ride.ride_status} />
      </div>

      <div className="text-xs text-gray-600 space-y-1 mb-3">
        <p>📍 <span className="font-medium">Pickup:</span> {ride.pickup_name ?? ride.pickup_address_text ?? 'Custom location'}</p>
        <p>🏁 <span className="font-medium">Drop-off:</span> {ride.dropoff_name ?? ride.dropoff_address_text ?? 'Custom location'}</p>
        {eta && <p>⏱ <span className="font-medium">ETA:</span> ~{eta} min</p>}
        {ride.assigned_vehicle && <p>🚐 <span className="font-medium">Van:</span> {ride.assigned_vehicle}</p>}
      </div>

      {/* Van assignment for REQUESTED rides */}
      {ride.ride_status === 'REQUESTED' && (
        <div className="space-y-2">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Assign Van</p>
          <div className="grid grid-cols-3 gap-1.5">
            {VANS.map(v => (
              <button key={v} onClick={() => setSelectedVan(v)}
                className={`py-2 px-1 rounded-lg border text-xs font-medium transition-colors text-center ${selectedVan === v ? 'bg-navy text-white border-navy' : 'border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
                🚐 {v}
              </button>
            ))}
          </div>
          <button
            className="btn-primary text-xs py-1.5"
            disabled={isAssigning || !selectedVan}
            onClick={() => selectedVan && onAssign(ride.ride_id, selectedVan)}
          >
            {isAssigning ? 'Assigning…' : 'Confirm Assignment'}
          </button>
        </div>
      )}

      {/* Status update buttons for active rides */}
      {nextActions.length > 0 && (
        <div className="flex gap-1.5 mb-2">
          {nextActions.map(({ label, status }) => (
            <button key={status}
              onClick={() => onStatusUpdate(ride.ride_id, status)}
              className={`flex-1 text-xs py-1.5 px-2 rounded-lg font-medium transition-colors ${status === 'NO_SHOW' ? 'bg-red-50 text-red-600 border border-red-200 hover:bg-red-100' : 'bg-navy text-white hover:bg-navy/90'}`}>
              {label}
            </button>
          ))}
        </div>
      )}

      {/* Chat toggle for active rides */}
      {isActive && (
        <div className="border-t border-gray-100 pt-2 mt-1">
          <button onClick={() => setChatOpen(o => !o)}
            className="text-xs text-gray-500 font-medium flex items-center gap-1 hover:text-navy transition-colors">
            💬 Chat with rider {messages.length > 0 && <span className="bg-gold text-navy text-xs font-bold px-1.5 rounded-full">{messages.length}</span>}
            <span className="ml-auto">{chatOpen ? '▲' : '▼'}</span>
          </button>

          {chatOpen && (
            <div className="mt-2 space-y-2">
              <div className="max-h-28 overflow-y-auto space-y-1">
                {messages.length === 0
                  ? <p className="text-xs text-gray-400 text-center py-2">No messages yet</p>
                  : messages.map((m, i) => (
                    <div key={m.log_id ?? i} className={`text-xs rounded-lg px-2.5 py-1.5 ${m.actor_role === 'Rider' ? 'bg-gray-100 text-gray-700' : 'bg-navy text-white ml-4'}`}>
                      <span className="font-semibold">{m.actor_role === 'Rider' ? '🧑 Rider' : '📡 You'}: </span>{m.message_content}
                    </div>
                  ))
                }
              </div>
              <div className="flex flex-wrap gap-1 mb-1">
                {QUICK_REPLIES.map(q => (
                  <button key={q} onClick={() => { onSendMessage(ride.ride_id, q); }}
                    className="text-xs border border-gray-200 rounded-full px-2 py-0.5 text-gray-500 hover:bg-gray-50 transition-colors">
                    {q}
                  </button>
                ))}
              </div>
              <div className="flex gap-1.5">
                <input value={msgInput} onChange={e => setMsgInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleSend()}
                  placeholder="Type a message…"
                  className="flex-1 border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-navy/20" />
                <button onClick={handleSend} className="bg-navy text-white px-3 py-1.5 rounded-lg text-xs font-medium">Send</button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
