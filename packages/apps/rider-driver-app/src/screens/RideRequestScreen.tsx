import React, { useEffect, useState } from 'react';
import { Marker } from '@vis.gl/react-google-maps';
import api from '../services/api';
import { CampusLocation } from '@aces-plus/types';
import { MapsShell } from '../components/MapsShell';
import { useAuthStore } from '../contexts/authStore';

const CAMPUS = { lat: 41.5059, lng: -90.5511 };

interface Props { onRideRequested: (rideId: string) => void; onShowHistory: () => void; }

export const RideRequestScreen = ({ onRideRequested, onShowHistory }: Props) => {
  const { user } = useAuthStore();
  const [locations, setLocations] = useState<CampusLocation[]>([]);
  const [pickupId, setPickupId] = useState('');
  const [dropoffId, setDropoffId] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/admin/locations')
      .then(r => setLocations(r.data.locations.filter((l: CampusLocation) => l.is_active)))
      .catch(() => setError('Failed to load locations. Is the API running?'));
  }, []);

  const pickup  = locations.find(l => l.location_id === pickupId);
  const dropoff = locations.find(l => l.location_id === dropoffId);

  const handleSubmit = async () => {
    if (!pickup || !dropoff) { setError('Please select both locations.'); return; }
    if (pickupId === dropoffId) { setError('Pickup and dropoff cannot be the same.'); return; }
    setError(''); setSubmitting(true);
    try {
      const { data } = await api.post('/rides', {
        pickup_location_id: pickup.location_id,
        pickup_latitude: pickup.latitude,
        pickup_longitude: pickup.longitude,
        dropoff_location_id: dropoff.location_id,
        dropoff_latitude: dropoff.latitude,
        dropoff_longitude: dropoff.longitude,
      });
      onRideRequested(data.ride.ride_id);
    } catch { setError('Failed to submit. Please try again.'); }
    finally { setSubmitting(false); }
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-8">
      {/* Profile header */}
      <div className="max-w-lg mx-auto px-4 pt-5 pb-3 flex items-center gap-3">
        {user?.avatar_url
          ? <img src={user.avatar_url} alt="" className="w-11 h-11 rounded-full object-cover ring-2 ring-gold" />
          : <div className="w-11 h-11 rounded-full bg-navy flex items-center justify-center text-white font-bold">{user?.first_name?.[0]}</div>
        }
        <div className="flex-1">
          <p className="font-bold text-navy">Hi, {user?.first_name}!</p>
          <p className="text-xs text-gray-400">Where are you headed today?</p>
        </div>
        <button onClick={onShowHistory} className="text-xs text-gray-400 hover:text-navy transition-colors flex items-center gap-1">
          🕐 History
        </button>
      </div>

      {/* Map */}
      <MapsShell defaultCenter={CAMPUS} defaultZoom={15} className="h-56">
        {pickup  && <Marker position={{ lat: Number(pickup.latitude),  lng: Number(pickup.longitude)  }} title="Pickup" />}
        {dropoff && <Marker position={{ lat: Number(dropoff.latitude), lng: Number(dropoff.longitude) }} title="Drop-off" />}
      </MapsShell>

      {/* Form card */}
      <div className="max-w-lg mx-auto px-4 -mt-5 relative z-10">
        <div className="card">
          <h2 className="text-base font-bold text-navy mb-4">Request a Ride</h2>

          <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1.5">Pickup</label>
          <select value={pickupId} onChange={e => setPickupId(e.target.value)}
            className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm mb-4 bg-white focus:outline-none focus:ring-2 focus:ring-navy/20">
            <option value="">Select pickup location…</option>
            {locations.map(l => <option key={l.location_id} value={l.location_id}>{l.location_name}</option>)}
          </select>

          <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1.5">Drop-off</label>
          <select value={dropoffId} onChange={e => setDropoffId(e.target.value)}
            className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm mb-5 bg-white focus:outline-none focus:ring-2 focus:ring-navy/20">
            <option value="">Select drop-off location…</option>
            {locations.map(l => <option key={l.location_id} value={l.location_id}>{l.location_name}</option>)}
          </select>

          {error && <p className="text-red-500 text-sm mb-3">{error}</p>}

          <button onClick={handleSubmit} disabled={submitting || !pickupId || !dropoffId} className="btn-primary">
            {submitting ? 'Submitting…' : 'Request Ride'}
          </button>
        </div>
      </div>
    </div>
  );
};
