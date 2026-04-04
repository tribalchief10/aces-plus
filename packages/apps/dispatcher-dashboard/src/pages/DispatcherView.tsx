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
  const [isAssigning, setIsAssigning] = useState(false);
  const [activeTab, setActiveTab] = useState<'queue' | 'active'>('queue');
  const [rideMessages, setRideMessages] = useState<Record<string, any[]>>({});
  const [emergencies, setEmergencies] = useState<any[]>([]);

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
    s.emit('join_dispatchers');
    s.on('new_ride_request', ({ ride }) => {
      setRides(prev => [ride, ...prev.filter(r => r.ride_id !== ride.ride_id)]);
    });
    s.on('ride_updated', ({ ride }) => setRides(prev => prev.map(r => r.ride_id === ride.ride_id ? ride : r)));
    s.on('driver_location', ({ driver_id, latitude, longitude }) =>
      setDriverLocs(prev => ({ ...prev, [driver_id]: { lat: latitude, lng: longitude } }))
    );
    s.on('emergency_alert', (payload) => {
      setEmergencies(prev => [...prev, payload]);
      // Play urgent sound
      try {
        const ctx = new AudioContext();
        for (let i = 0; i < 3; i++) {
          const o = ctx.createOscillator();
          const g = ctx.createGain();
          o.connect(g); g.connect(ctx.destination);
          o.frequency.value = 880;
          g.gain.setValueAtTime(0.6, ctx.currentTime + i * 0.4);
          g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.4 + 0.3);
          o.start(ctx.currentTime + i * 0.4);
          o.stop(ctx.currentTime + i * 0.4 + 0.3);
        }
      } catch {}
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification('🚨 EMERGENCY', { body: `${payload.rider_name} needs immediate help!`, requireInteraction: true });
      }
    });
    s.on('new_message', (msg) => {
      setRideMessages(prev => ({
        ...prev,
        [msg.ride_id]: [...(prev[msg.ride_id] ?? []), msg],
      }));
    });
    s.on('driver_status_update', fetchData);
    return () => { s.disconnect(); };
  }, [token, fetchData]);

  // Load existing messages for active rides
  useEffect(() => {
    const activeRides = rides.filter(r => ['ASSIGNED','ON_WAY','ARRIVED','STARTED'].includes(r.ride_status));
    activeRides.forEach(r => {
      if (!rideMessages[r.ride_id]) {
        api.get(`/rides/${r.ride_id}/logs`)
          .then(({ data }) => {
            const msgs = data.logs.filter((l: any) => l.event_type === 'Message');
            if (msgs.length > 0) {
              setRideMessages(prev => ({ ...prev, [r.ride_id]: msgs }));
            }
          })
          .catch(() => {});
      }
    });
  }, [rides]);

  const handleAssign = async (rideId: string, vehicle: string) => {
    setIsAssigning(true);
    try { await api.patch(`/rides/${rideId}/assign`, { vehicle }); await fetchData(); }
    finally { setIsAssigning(false); }
  };

  const handleStatusUpdate = async (rideId: string, status: string) => {
    try { await api.patch(`/rides/${rideId}/status`, { status }); await fetchData(); }
    catch {}
  };

  const handleSendMessage = async (rideId: string, message: string) => {
    try {
      const { data } = await api.post(`/rides/${rideId}/message`, { message_content: message });
      setRideMessages(prev => ({
        ...prev,
        [rideId]: [...(prev[rideId] ?? []), data.message],
      }));
    } catch {}
  };

  const queueRides  = rides.filter(r => r.ride_status === 'REQUESTED');
  const activeRides = rides.filter(r => !['REQUESTED','COMPLETED','CANCELLED','NO_SHOW'].includes(r.ride_status));
  const shownRides  = activeTab === 'queue' ? queueRides : activeRides;

  return (
    <div className="flex flex-col h-[calc(100vh-56px)]">
      {emergencies.map((e, i) => (
        <div key={i} className="bg-red-600 text-white px-4 py-2.5 flex items-center justify-between text-sm font-semibold z-50 animate-pulse">
          <span>🚨 EMERGENCY — {e.rider_name} needs immediate help! {e.assigned_vehicle ? `(${e.assigned_vehicle})` : ''}</span>
          <button onClick={() => setEmergencies(prev => prev.filter((_, j) => j !== i))}
            className="text-white/80 hover:text-white ml-4 font-bold text-lg leading-none">✕</button>
        </div>
      ))}
    <div className="flex flex-1 min-h-0">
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
          <p className="text-xs font-semibold text-gray-500 mb-1.5">DRIVERS</p>
          <div className="flex flex-wrap gap-1.5">
            {drivers.length === 0
              ? <p className="text-xs text-gray-400">No drivers configured</p>
              : drivers.map(d => (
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
              <RideCard key={r.ride_id} ride={r}
                onAssign={handleAssign}
                onStatusUpdate={handleStatusUpdate}
                onSendMessage={handleSendMessage}
                messages={rideMessages[r.ride_id] ?? []}
                isAssigning={isAssigning} />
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
                title="Pickup"
              />
            ))}
          </MapsShell>
        </div>
        <div className="pointer-events-none absolute bottom-4 right-4 z-20 bg-white rounded-xl shadow-lg p-3 text-xs space-y-1.5">
          <p className="font-semibold text-gray-700 mb-1">Legend</p>
          <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-yellow-400 inline-block" /><span>Pickup</span></div>
        </div>
      </main>
    </div>
    </div>
  );
};
