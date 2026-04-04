import { useEffect, useState } from 'react';
import { Ride } from '@aces-plus/types';
import api from '../services/api';

const STATUS_LABEL: Record<string, string> = {
  COMPLETED: 'Completed', CANCELLED: 'Cancelled', NO_SHOW: 'No Show',
};
const STATUS_COLOR: Record<string, string> = {
  COMPLETED: 'bg-green-100 text-green-700',
  CANCELLED: 'bg-red-100 text-red-600',
  NO_SHOW: 'bg-amber-100 text-amber-700',
};

interface Props { onBack: () => void; }

export const RideHistoryScreen = ({ onBack }: Props) => {
  const [rides, setRides] = useState<Ride[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/rides').then(({ data }) => {
      const past = data.rides.filter((r: Ride) =>
        ['COMPLETED', 'CANCELLED', 'NO_SHOW'].includes(r.ride_status)
      );
      setRides(past);
    }).finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-navy text-white px-4 py-4 flex items-center gap-3 shadow">
        <button onClick={onBack} className="text-white/70 hover:text-white transition-colors">
          ← Back
        </button>
        <h1 className="font-bold text-lg">Ride History</h1>
      </div>

      <div className="max-w-lg mx-auto px-4 py-4 space-y-3">
        {loading && (
          <p className="text-center text-gray-400 text-sm py-10">Loading…</p>
        )}
        {!loading && rides.length === 0 && (
          <div className="text-center py-16">
            <p className="text-4xl mb-3">🚐</p>
            <p className="text-gray-500 font-medium">No past rides yet</p>
            <p className="text-gray-400 text-sm mt-1">Your completed rides will appear here</p>
          </div>
        )}
        {rides.map(ride => (
          <div key={ride.ride_id} className="card">
            <div className="flex items-start justify-between mb-2">
              <div>
                <p className="text-xs text-gray-400">{new Date(ride.requested_at).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</p>
                <p className="text-xs text-gray-400">{new Date(ride.requested_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
              </div>
              <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${STATUS_COLOR[ride.ride_status]}`}>
                {STATUS_LABEL[ride.ride_status]}
              </span>
            </div>
            <div className="space-y-1 text-sm text-gray-700">
              <p>📍 <span className="font-medium">{ride.pickup_name ?? ride.pickup_address_text ?? 'Custom location'}</span></p>
              <p>🏁 <span className="font-medium">{ride.dropoff_name ?? ride.dropoff_address_text ?? 'Custom location'}</span></p>
              {ride.assigned_vehicle && <p>🚐 <span className="font-medium">{ride.assigned_vehicle}</span></p>}
              {ride.cancellation_reason && (
                <p className="text-xs text-gray-400 mt-1">Reason: {ride.cancellation_reason}</p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
