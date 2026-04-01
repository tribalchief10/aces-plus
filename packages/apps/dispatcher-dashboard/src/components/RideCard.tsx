import { Ride, Driver } from '@aces-plus/types';
import { StatusBadge } from './StatusBadge';

interface Props {
  ride: Ride;
  drivers: Driver[];
  suggestedDriverId?: string;
  onAssign: (rideId: string, driverId: string) => void;
  isAssigning: boolean;
  isEmergency?: boolean;
}

export const RideCard = ({ ride, drivers, suggestedDriverId, onAssign, isAssigning, isEmergency }: Props) => {
  const availableDrivers = drivers.filter(d => d.is_on_shift && !d.current_ride_id);
  const eta = ride.estimated_wait_time_ms ? Math.round(ride.estimated_wait_time_ms / 60000) : null;

  return (
    <div className={`card mb-3 ${isEmergency ? 'border-red-500 border-2 bg-red-50 animate-pulse' : ''}`}>
      {isEmergency && (
        <div className="flex items-center gap-2 mb-2 text-red-600 font-bold text-sm">
          <span>🚨</span> EMERGENCY ACTIVE
        </div>
      )}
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
        {ride.driver_name && <p>🚗 <span className="font-medium">Driver:</span> {ride.driver_name}</p>}
      </div>
      {ride.ride_status === 'REQUESTED' && (
        <div className="flex items-center gap-2">
          <select
            className="flex-1 text-xs border border-gray-200 rounded-lg px-2 py-1.5 bg-white"
            defaultValue={suggestedDriverId ?? ''}
            id={`driver-select-${ride.ride_id}`}
          >
            <option value="">Select driver…</option>
            {availableDrivers.map(d => (
              <option key={d.driver_id} value={d.driver_id}>
                {d.first_name} {d.last_name} {d.driver_id === suggestedDriverId ? '⭐ suggested' : ''}
              </option>
            ))}
          </select>
          <button
            className="btn-primary text-xs py-1.5 px-3"
            disabled={isAssigning}
            onClick={() => {
              const sel = document.getElementById(`driver-select-${ride.ride_id}`) as HTMLSelectElement;
              if (sel?.value) onAssign(ride.ride_id, sel.value);
            }}
          >
            Assign
          </button>
        </div>
      )}
    </div>
  );
};
