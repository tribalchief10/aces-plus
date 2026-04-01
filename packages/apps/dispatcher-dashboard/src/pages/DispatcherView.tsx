import { useEffect, useState, useCallback } from 'react';
import { Marker } from '@vis.gl/react-google-maps';
import { Ride, Driver } from '@aces-plus/types';
import { io } from 'socket.io-client';
import api from '../api/client';
import { useAuthStore } from '../contexts/authStore';
import { RideCard } from '../components/RideCard';
import { MapsShell } from '../components/MapsShell';

const SOCKET_URL = (import.meta.env.VITE_API_URL || 'http://localhost:4000/api').replace('/api', '');
const CAMPUS = { lat: 41.5059, lng: -90.5511 };

export const DispatcherView = () => {
  const { token } = useAuthStore();
  const [rides, setRides] = useState<Ride[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [driverLocs, setDriverLocs] = useState<Record<string, { lat: number; lng: number }>>({});
  const [suggestions, setSuggestions] = useState<Record<string, string>>({});
  const [emergencies, setEmergencies] = useState<Set<string>>(new Set());
  const [isAssigning, setIsAssigning] = useState(false);
  const [activeTab, setActiveTab] = useState<'queue' | 'active'>('queue');

  const fetchData = useCallback(async () => {
    try {
      const [r, d] = await Promise.all([api.get('/rides'), api.get('/drivers')]);
      setRides(r.data.rides);
      setDrivers(d.data.drivers);
    } catch {}
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  useEffect(() => {
    if (!token) return;
    const s = io(SOCKET_URL, { auth: { token } });
    s.on('new_ride_request', ({ ride, suggested_driver_id }) => {
      setRides(prev => [ride, ...prev.filter(r => r.ride_id !== ride.ride_id)]);
      if (suggested_driver_id) setSuggestions(prev => ({ ...prev, [ride.ride_id]: suggested_driver_id }));
    });
    s.on('ride_updated', ({ ride }) => setRides(prev => prev.map(r => r.ride_id === ride.ride_id ? ride : r)));
    s.on('driver_location', ({ driver_id, latitude, longitude }) =>
      setDriverLocs(prev => ({ ...prev, [driver_id]: { lat: latitude, lng: longitude } }))
    );
    s.on('driver_status_update', fetchData);
    s.on('emergency_alert', ({ ride_id }) => setEmergencies(prev => new Set([...prev, ride_id])));
    return () => { s.disconnect(); };
  }, [token, fetchData]);

  const handleAssign = async (rideId: string, driverId: string) => {
    setIsAssigning(true);
    try { await api.patch(`/rides/${rideId}/assign`, { driver_id: driverId }); await fetchData(); }
    finally { setIsAssigning(false); }
  };

  const queueRides  = rides.filter(r => r.ride_status === 'REQUESTED');
  const activeRides = rides.filter(r => !['REQUESTED','COMPLETED','CANCELLED','NO_SHOW'].includes(r.ride_status));
  const shownRides  = activeTab === 'queue' ? queueRides : activeRides;

  return (
    <div className="flex h-[calc(100vh-56px)]">
      <aside className="w-80 bg-gray-50 border-r border-gray-200 flex flex-col overflow-hidden">
        <div className="p-3 border-b border-gray-200 flex gap-1">
          <button onClick={() => setActiveTab('queue')}
            className={`flex-1 py-1.5 rounded-lg text-sm font-medium transition-colors ${activeTab === 'queue' ? 'bg-navy text-white' : 'text-gray-600 hover:bg-gray-200'}`}>
            Queue {queueRides.length > 0 && <span className="ml-1 bg-gold text-navy text-xs font-bold px-1.5 rounded-full">{queueRides.length}</span>}
          </button>
          <button onClick={() => setActiveTab('active')}
            className={`flex-1 py-1.5 rounded-lg text-sm font-medium transition-colors ${activeTab === 'active' ? 'bg-navy text-white' : 'text-gray-600 hover:bg-gray-200'}`}>
            Active {activeRides.length > 0 && <span className="ml-1 bg-gold text-navy text-xs font-bold px-1.5 rounded-full">{activeRides.length}</span>}
          </button>
        </div>
        <div className="px-3 py-2 border-b border-gray-200 bg-white">
          <p className="text-xs font-semibold text-gray-500 mb-1.5">ON SHIFT</p>
          <div className="flex flex-wrap gap-1.5">
            {drivers.filter(d => d.is_on_shift).length === 0
              ? <p className="text-xs text-gray-400">No drivers on shift</p>
              : drivers.filter(d => d.is_on_shift).map(d => (
                <span key={d.driver_id} className={`text-xs px-2 py-0.5 rounded-full font-medium ${d.current_ride_id ? 'bg-amber-100 text-amber-700' : 'bg-green-100 text-green-700'}`}>
                  {d.first_name} {d.current_ride_id ? '(busy)' : '(free)'}
                </span>
              ))
            }
          </div>
        </div>
        <div className="flex-1 overflow-y-auto p-3">
          {shownRides.length === 0
            ? <p className="text-center text-gray-400 text-sm mt-8">{activeTab === 'queue' ? 'No pending requests' : 'No active rides'}</p>
            : shownRides.map(r => (
              <RideCard key={r.ride_id} ride={r} drivers={drivers}
                suggestedDriverId={suggestions[r.ride_id]}
                onAssign={handleAssign} isAssigning={isAssigning}
                isEmergency={emergencies.has(r.ride_id)} />
            ))
          }
        </div>
      </aside>

      <main className="relative min-h-0 min-w-0 flex-1">
        <div className="absolute inset-0">
          <MapsShell defaultCenter={CAMPUS} defaultZoom={16}>
            {Object.entries(driverLocs).map(([dId, pos]) => (
              <Marker key={dId} position={pos} title="Driver" />
            ))}
            {rides.filter(r => r.pickup_latitude).map(r => (
              <Marker
                key={r.ride_id}
                position={{ lat: Number(r.pickup_latitude), lng: Number(r.pickup_longitude) }}
                title={emergencies.has(r.ride_id) ? 'Emergency pickup' : 'Pickup'}
              />
            ))}
          </MapsShell>
        </div>
        <div className="pointer-events-none absolute bottom-4 right-4 z-20 bg-white rounded-xl shadow-lg p-3 text-xs space-y-1.5">
          <p className="font-semibold text-gray-700 mb-1">Legend</p>
          <div className="flex items-center gap-2"><span>🚗</span><span>Driver (live)</span></div>
          <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-yellow-400 inline-block" /><span>Pickup</span></div>
          <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-red-500 inline-block" /><span>Emergency</span></div>
        </div>
      </main>
    </div>
  );
};
