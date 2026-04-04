import { useEffect, useState, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { Marker } from '@vis.gl/react-google-maps';
import { Ride } from '@aces-plus/types';
import api from '../services/api';
import { useAuthStore } from '../contexts/authStore';
import { MapsShell } from '../components/MapsShell';
import { requestNotificationPermission, showNotification, playAlert, distanceMetres, TWO_MIN_THRESHOLD_METRES } from '../utils/notify';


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
  const [cancelling, setCancelling] = useState(false);
  const [cancelError, setCancelError] = useState('');
  const [emergencySent, setEmergencySent] = useState(false);
  const socketRef = useRef<Socket | null>(null);
  const twoMinAlertedRef = useRef(false);

  useEffect(() => {
    api.get('/rides').then(r => {
      const found = r.data.rides.find((rd: Ride) => rd.ride_id === rideId);
      if (found) setRide(found);
    });
    api.get(`/rides/${rideId}/logs`).then(r => {
      const msgs = r.data.logs.filter((l: any) => l.event_type === 'Message');
      if (msgs.length) setMessages(msgs);
    }).catch(() => {});
  }, [rideId]);

  useEffect(() => { requestNotificationPermission(); }, []);

  useEffect(() => {
    if (!token) return;
    const s = io(SOCKET_URL, { auth: { token } });
    socketRef.current = s;
    s.emit('join_ride', rideId);
    s.on('ride_status_update', ({ ride: updated }) => {
      setRide(updated);
      if (updated.ride_status === 'ON_WAY') {
        playAlert('soft');
        showNotification('Driver On the Way', 'Your driver is heading to your pickup location.');
      }
      if (updated.ride_status === 'ARRIVED') {
        playAlert('urgent');
        showNotification('Driver Arrived!', 'Your driver is here. You have 5 minutes.');
        setWaitSecs(300);
      }
      if (['COMPLETED','CANCELLED','NO_SHOW'].includes(updated.ride_status)) setTimeout(onRideComplete, 3000);
    });
    s.on('driver_location', ({ latitude, longitude }) => {
      setDriverPos({ lat: latitude, lng: longitude });
      setRide(prev => {
        if (prev && ['ASSIGNED','ON_WAY'].includes(prev.ride_status) && !twoMinAlertedRef.current) {
          const dist = distanceMetres(latitude, longitude, Number(prev.pickup_latitude), Number(prev.pickup_longitude));
          if (dist <= TWO_MIN_THRESHOLD_METRES) {
            twoMinAlertedRef.current = true;
            playAlert('soft');
            showNotification('Driver Almost Here', 'Your driver is about 2 minutes away!');
          }
        }
        return prev;
      });
    });
    s.on('new_message', (msg) => {
      setMessages(prev => [...prev, msg]);
      if (msg.actor_role !== 'Rider') {
        playAlert('soft');
        showNotification('New Message from Dispatcher', msg.message_content);
      }
    });
    return () => { s.disconnect(); };
  }, [token, rideId]);

  useEffect(() => {
    if (waitSecs === null) return;
    const t = setInterval(() => setWaitSecs(p => (p !== null && p > 0 ? p - 1 : 0)), 1000);
    return () => clearInterval(t);
  }, [waitSecs !== null]);

  const triggerEmergency = async () => {
    if (!confirm('This will immediately alert the dispatcher. Confirm emergency?')) return;
    try {
      await api.post(`/rides/${rideId}/emergency`, {});
      setEmergencySent(true);
      playAlert('urgent');
    } catch {}
  };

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

  const stepIndex = ride ? STATUS_STEPS.indexOf(ride.ride_status) : 0;
  const eta = ride?.estimated_wait_time_ms ? Math.round(ride.estimated_wait_time_ms / 60000) : null;
  const canMessage = ride && ['ASSIGNED','ON_WAY','ARRIVED','STARTED'].includes(ride.ride_status);
  const canCancel  = ride && ['REQUESTED','ASSIGNED'].includes(ride.ride_status);

  if (!ride) return <div className="flex items-center justify-center h-64 text-gray-400 text-sm">Loading ride…</div>;

  return (
    <div className="min-h-screen bg-gray-50 pb-10">
      {/* Map */}
      <MapsShell defaultCenter={driverPos ?? CAMPUS} defaultZoom={15} className="h-56">
        {driverPos && <Marker position={driverPos} title="Driver" />}
        <Marker position={{ lat: Number(ride.pickup_latitude),  lng: Number(ride.pickup_longitude)  }} title="Pickup" />
        <Marker position={{ lat: Number(ride.dropoff_latitude), lng: Number(ride.dropoff_longitude) }} title="Drop-off" />
      </MapsShell>

      <div className="max-w-lg mx-auto px-4 -mt-5 relative z-10 space-y-3">

        {/* Status card */}
        <div className="card">
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-xs text-gray-400 uppercase tracking-wide font-semibold mb-0.5">Status</p>
              <h2 className="font-bold text-navy text-lg leading-tight">{STATUS_LABELS[ride.ride_status] ?? ride.ride_status}</h2>
            </div>
            {eta && ride.ride_status === 'REQUESTED' && (
              <span className="text-xs bg-gold text-navy font-bold px-2.5 py-1 rounded-full whitespace-nowrap">~{eta} min</span>
            )}
          </div>

          {/* Progress bar */}
          <div className="flex items-center gap-1 mb-4">
            {STATUS_STEPS.slice(0, -1).map((_s, i) => (
              <div key={i} className={`flex-1 h-2 rounded-full transition-all duration-500 ${i < stepIndex ? 'bg-navy' : i === stepIndex ? 'bg-gold' : 'bg-gray-100'}`} />
            ))}
          </div>

          {ride.assigned_vehicle && (
            <div className="flex items-center gap-2 mb-3 p-2.5 bg-gray-50 rounded-xl">
              <div className="w-8 h-8 rounded-full bg-navy flex items-center justify-center text-white text-xs font-bold">
                🚐
              </div>
              <div>
                <p className="text-xs text-gray-400">Your van</p>
                <p className="text-sm font-semibold text-navy">{ride.assigned_vehicle}</p>
              </div>
            </div>
          )}

          {ride.pickup_name  && <p className="text-sm text-gray-600 mb-1">📍 <span className="font-medium">{ride.pickup_name}</span></p>}
          {ride.dropoff_name && <p className="text-sm text-gray-600">🏁 <span className="font-medium">{ride.dropoff_name}</span></p>}

          {waitSecs !== null && ride.ride_status === 'ARRIVED' && (
            <div className={`mt-3 text-center py-2.5 rounded-xl font-semibold text-sm ${waitSecs <= 60 ? 'bg-red-100 text-red-700' : waitSecs <= 180 ? 'bg-amber-100 text-amber-700' : 'bg-blue-50 text-blue-700'}`}>
              ⏱ Driver waiting: {Math.floor(waitSecs / 60)}:{String(waitSecs % 60).padStart(2, '0')}
            </div>
          )}
          {ride.ride_status === 'COMPLETED' && (
            <div className="mt-3 text-center py-2.5 rounded-xl bg-green-50 text-green-700 font-semibold text-sm">✅ Ride complete!</div>
          )}
          {['CANCELLED','NO_SHOW'].includes(ride.ride_status) && (
            <div className="mt-3 text-center py-2.5 rounded-xl bg-red-50 text-red-600 font-semibold text-sm">Ride ended</div>
          )}
        </div>

        {/* Messaging card */}
        {canMessage && (
          <div className="card">
            <h3 className="text-sm font-semibold text-navy mb-2">Message Dispatcher</h3>
            <div className="space-y-2 max-h-32 overflow-y-auto mb-2">
              {messages.map(m => (
                <div key={m.log_id} className="text-xs bg-gray-50 border border-gray-100 rounded-lg px-3 py-1.5">
                  <span className="font-semibold text-navy">{m.actor_role}: </span>{m.message_content}
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <input value={message} onChange={e => setMessage(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && sendMessage()}
                placeholder="Type a message…"
                className="flex-1 border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-navy/20" />
              <button onClick={sendMessage} className="bg-navy text-white px-4 py-2 rounded-xl text-sm font-medium">Send</button>
            </div>
            <div className="flex flex-wrap gap-2 mt-2">
              {["Running 1 min late", "I'm outside now", "Which entrance?"].map(q => (
                <button key={q} onClick={() => setMessage(q)} className="text-xs border border-gray-200 rounded-full px-3 py-1 text-gray-500 hover:bg-gray-50 transition-colors">{q}</button>
              ))}
            </div>
          </div>
        )}

        {/* Emergency button — visible during active ride */}
        {ride && !['REQUESTED','COMPLETED','CANCELLED','NO_SHOW'].includes(ride.ride_status) && (
          <div>
            {emergencySent
              ? <div className="bg-red-50 border border-red-200 rounded-xl py-3 text-center text-sm font-semibold text-red-600">
                  🚨 Emergency alert sent — dispatcher has been notified
                </div>
              : <button onClick={triggerEmergency}
                  className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3.5 rounded-xl text-sm transition-colors shadow-sm">
                  🚨 Emergency — Notify Dispatcher
                </button>
            }
          </div>
        )}

        {/* Actions row */}
        {canCancel && (
          <div className="pt-1">
            {cancelError && <p className="text-red-500 text-xs mb-1">{cancelError}</p>}
            <button onClick={cancelRide} disabled={cancelling}
              className="w-full text-sm text-gray-500 border border-gray-200 rounded-xl py-2.5 hover:bg-gray-50 transition-colors disabled:opacity-50">
              {cancelling ? 'Cancelling…' : 'Cancel Ride'}
            </button>
          </div>
        )}

      </div>
    </div>
  );
};
