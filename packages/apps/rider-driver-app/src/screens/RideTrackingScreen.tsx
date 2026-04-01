import { useEffect, useState, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { Marker } from '@vis.gl/react-google-maps';
import { Ride } from '@aces-plus/types';
import api from '../services/api';
import { useAuthStore } from '../contexts/authStore';
import { MapsShell } from '../components/MapsShell';

const CAMPUS = { lat: 41.5059, lng: -90.5511 };
const SOCKET_URL = (import.meta.env.VITE_API_URL || 'http://localhost:4000/api').replace('/api', '');

const STATUS_STEPS = ['REQUESTED','ASSIGNED','ON_WAY','ARRIVED','STARTED','COMPLETED'];
const STATUS_LABELS: Record<string, string> = {
  REQUESTED: 'Request Received', ASSIGNED: 'Driver Assigned',
  ON_WAY: 'Driver On the Way', ARRIVED: 'Driver Arrived',
  STARTED: 'Ride In Progress', COMPLETED: 'Ride Complete',
};

interface Props { rideId: string; onRideComplete: () => void; }

export const RideTrackingScreen = ({ rideId, onRideComplete }: Props) => {
  const { token } = useAuthStore();
  const [ride, setRide] = useState<Ride | null>(null);
  const [driverPos, setDriverPos] = useState<{ lat: number; lng: number } | null>(null);
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState<any[]>([]);
  const [waitSecs, setWaitSecs] = useState<number | null>(null);
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    api.get('/rides').then(r => {
      const found = r.data.rides.find((rd: Ride) => rd.ride_id === rideId);
      if (found) setRide(found);
    });
  }, [rideId]);

  useEffect(() => {
    if (!token) return;
    const s = io(SOCKET_URL, { auth: { token } });
    socketRef.current = s;
    s.emit('join_ride', rideId);
    s.on('ride_status_update', ({ ride: updated }) => {
      setRide(updated);
      if (['COMPLETED','CANCELLED','NO_SHOW'].includes(updated.ride_status)) setTimeout(onRideComplete, 3000);
      if (updated.ride_status === 'ARRIVED') setWaitSecs(300);
    });
    s.on('driver_location', ({ latitude, longitude }) => setDriverPos({ lat: latitude, lng: longitude }));
    s.on('new_message', (msg) => setMessages(prev => [...prev, msg]));
    return () => { s.disconnect(); };
  }, [token, rideId]);

  useEffect(() => {
    if (waitSecs === null) return;
    const t = setInterval(() => setWaitSecs(p => (p !== null && p > 0 ? p - 1 : 0)), 1000);
    return () => clearInterval(t);
  }, [waitSecs !== null]);

  const [cancelling, setCancelling] = useState(false);
  const [cancelError, setCancelError] = useState('');

  const cancelRide = async () => {
    if (!confirm('Are you sure you want to cancel this ride?')) return;
    setCancelling(true);
    setCancelError('');
    try {
      await api.patch(`/rides/${rideId}/status`, { status: 'CANCELLED', reason: 'Cancelled by rider' });
    } catch {
      setCancelError('Failed to cancel. Please try again.');
      setCancelling(false);
    }
  };

  const sendMessage = async () => {
    if (!message.trim()) return;
    await api.post(`/rides/${rideId}/message`, { message_content: message });
    setMessage('');
  };

  const triggerEmergency = async () => {
    if (!confirm('Trigger emergency alert?')) return;
    navigator.geolocation.getCurrentPosition(
      async (pos) => { await api.post(`/rides/${rideId}/emergency`, { latitude: pos.coords.latitude, longitude: pos.coords.longitude }); },
      async () => { await api.post(`/rides/${rideId}/emergency`, { latitude: 0, longitude: 0 }); }
    );
  };

  const stepIndex = ride ? STATUS_STEPS.indexOf(ride.ride_status) : 0;
  const eta = ride?.estimated_wait_time_ms ? Math.round(ride.estimated_wait_time_ms / 60000) : null;
  const canMessage = ride && ['ASSIGNED','ON_WAY','ARRIVED','STARTED'].includes(ride.ride_status);
  const canCancel  = ride && ['REQUESTED','ASSIGNED'].includes(ride.ride_status);

  if (!ride) return <div className="flex items-center justify-center h-64 text-gray-400">Loading ride…</div>;

  return (
    <div className="min-h-screen bg-gray-50 pb-8">
      <MapsShell defaultCenter={driverPos ?? CAMPUS} defaultZoom={15} className="h-48">
        {driverPos && <Marker position={driverPos} title="Driver" />}
        <Marker
          position={{ lat: Number(ride.pickup_latitude), lng: Number(ride.pickup_longitude) }}
          title="Pickup"
        />
      </MapsShell>
      <div className="px-4 -mt-4 relative z-10 space-y-4">
        <div className="card">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-bold text-navy text-lg">{STATUS_LABELS[ride.ride_status] ?? ride.ride_status}</h2>
            {eta && ride.ride_status === 'REQUESTED' && <span className="text-xs bg-gold text-navy font-bold px-2 py-1 rounded-full">~{eta} min</span>}
          </div>
          {ride.driver_name && <p className="text-sm text-gray-600 mb-1">🚗 Driver: <span className="font-medium">{ride.driver_name}</span></p>}
          {ride.pickup_name  && <p className="text-sm text-gray-600 mb-1">📍 Pickup: {ride.pickup_name}</p>}
          {ride.dropoff_name && <p className="text-sm text-gray-600 mb-3">🏁 Drop-off: {ride.dropoff_name}</p>}
          <div className="flex items-center gap-1 mb-3">
            {STATUS_STEPS.slice(0,-1).map((_s, i) => (
              <div key={i} className={`flex-1 h-1.5 rounded-full transition-colors ${i <= stepIndex - 1 ? 'bg-navy' : 'bg-gray-200'}`} />
            ))}
          </div>
          {waitSecs !== null && ride.ride_status === 'ARRIVED' && (
            <div className={`text-center py-2 rounded-xl font-semibold text-sm mb-2 ${waitSecs <= 60 ? 'bg-red-100 text-red-700' : waitSecs <= 180 ? 'bg-amber-100 text-amber-700' : 'bg-blue-50 text-blue-700'}`}>
              ⏱ Driver waiting: {Math.floor(waitSecs / 60)}:{String(waitSecs % 60).padStart(2, '0')} remaining
            </div>
          )}
          {ride.ride_status === 'COMPLETED' && <p className="text-center text-green-600 font-semibold">✅ Ride complete!</p>}
          {['CANCELLED','NO_SHOW'].includes(ride.ride_status) && <p className="text-center text-red-500 font-semibold">Ride ended</p>}
        </div>
        {canMessage && (
          <div className="card">
            <h3 className="text-sm font-semibold text-gray-700 mb-2">Message Driver</h3>
            <div className="space-y-2 max-h-32 overflow-y-auto mb-2">
              {messages.map(m => (
                <div key={m.log_id} className="text-xs bg-gray-100 rounded-lg px-3 py-1.5">
                  <span className="font-medium text-navy">{m.actor_role}: </span>{m.message_content}
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <input value={message} onChange={e => setMessage(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && sendMessage()}
                placeholder="Type a message…"
                className="flex-1 border border-gray-200 rounded-xl px-3 py-2 text-sm" />
              <button onClick={sendMessage} className="bg-navy text-white px-4 py-2 rounded-xl text-sm">Send</button>
            </div>
            <div className="flex flex-wrap gap-2 mt-2">
              {["Running 1 min late","I'm outside now","Which entrance?"].map(q => (
                <button key={q} onClick={() => setMessage(q)} className="text-xs border border-gray-200 rounded-full px-3 py-1 text-gray-600 hover:bg-gray-50">{q}</button>
              ))}
            </div>
          </div>
        )}
        <div className="space-y-2">
          {canCancel && (
            <>
              {cancelError && <p className="text-red-500 text-xs text-center">{cancelError}</p>}
              <button
                onClick={cancelRide}
                disabled={cancelling}
                className="btn-secondary text-sm py-2"
              >
                {cancelling ? 'Cancelling…' : 'Cancel Ride'}
              </button>
            </>
          )}
          <button onClick={triggerEmergency} className="btn-danger text-sm py-2">🚨 Emergency</button>
        </div>
      </div>
    </div>
  );
};
