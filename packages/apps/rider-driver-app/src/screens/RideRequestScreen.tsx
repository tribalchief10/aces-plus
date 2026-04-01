import React, { useEffect, useState } from 'react';
import { Marker } from '@vis.gl/react-google-maps';
import api from '../services/api';
import { CampusLocation } from '@aces-plus/types';
import { MapsShell } from '../components/MapsShell';

const CAMPUS = { lat: 41.5059, lng: -90.5511 };

interface Props { onRideRequested: (rideId: string) => void; }

export const RideRequestScreen = ({ onRideRequested }: Props) => {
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
      <MapsShell defaultCenter={CAMPUS} defaultZoom={15} className="h-52">
        {pickup && <Marker position={{ lat: Number(pickup.latitude), lng: Number(pickup.longitude) }} title="Pickup" />}
        {dropoff && <Marker position={{ lat: Number(dropoff.latitude), lng: Number(dropoff.longitude) }} title="Drop-off" />}
      </MapsShell>
      <div className="px-4 -mt-4 relative z-10">
        <div className="card mb-4">
          <h2 className="text-lg font-bold text-navy mb-4">Request a Ride</h2>
          <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Pickup Location</label>
          <select value={pickupId} onChange={e => setPickupId(e.target.value)}
            className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm mb-4 bg-white">
            <option value="">Select pickup…</option>
            {locations.map(l => <option key={l.location_id} value={l.location_id}>{l.location_name}</option>)}
          </select>
          <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Drop-off Location</label>
          <select value={dropoffId} onChange={e => setDropoffId(e.target.value)}
            className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm mb-4 bg-white">
            <option value="">Select drop-off…</option>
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
