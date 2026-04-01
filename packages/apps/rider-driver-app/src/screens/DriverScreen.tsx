import { useEffect, useState, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { Ride } from '@aces-plus/types';
import api from '../services/api';
import { useAuthStore } from '../contexts/authStore';

const SOCKET_URL = (import.meta.env.VITE_API_URL || 'http://localhost:4000/api').replace('/api', '');
const VALID_NEXT: Record<string, string> = {
  ASSIGNED: 'ON_WAY', ON_WAY: 'ARRIVED', ARRIVED: 'STARTED', STARTED: 'COMPLETED',
};
const BTN_LABELS: Record<string, string> = {
  ON_WAY: "On the Way", ARRIVED: "Arrived at Pickup", STARTED: "Start Ride", COMPLETED: "Complete Ride",
};

export const DriverScreen = () => {
  const { token, user } = useAuthStore();
  const [onShift, setOnShift] = useState(false);
  const [vehicleId, setVehicleId] = useState('');
  const [ride, setRide] = useState<Ride | null>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [message, setMessage] = useState('');
  const [waitSecs, setWaitSecs] = useState<number | null>(null);
  const [updating, setUpdating] = useState(false);
  const socketRef = useRef<Socket | null>(null);
  const locationRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Load current shift state
  useEffect(() => {
    api.get('/auth/me').then(({ data }) => {
      setOnShift(data.user.is_on_shift ?? false);
      if (data.user.current_ride_id) {
        api.get('/rides').then(r => {
          const found = r.data.rides.find((rd: Ride) => rd.ride_id === data.user.current_ride_id);
          if (found) setRide(found);
        });
      }
    });
  }, []);

  // Socket
  useEffect(() => {
    if (!token || !onShift) return;
    const s = io(SOCKET_URL, { auth: { token } });
    socketRef.current = s;
    s.on('ride_status_update', ({ ride: updated }) => {
      setRide(updated);
      if (updated.ride_status === 'ARRIVED') setWaitSecs(300);
      if (['COMPLETED','CANCELLED','NO_SHOW'].includes(updated.ride_status)) {
        setRide(null); setWaitSecs(null);
      }
    });
    s.on('new_message', (msg) => setMessages(prev => [...prev, msg]));
    if (ride) s.emit('join_ride', ride.ride_id);
    return () => { s.disconnect(); };
  }, [token, onShift, ride?.ride_id]);

  // GPS location broadcast
  useEffect(() => {
    if (!onShift) return;
    const sendLocation = () => {
      navigator.geolocation.getCurrentPosition(pos => {
        api.patch('/drivers/location', { latitude: pos.coords.latitude, longitude: pos.coords.longitude }).catch(() => {});
      });
    };
    sendLocation();
    locationRef.current = setInterval(sendLocation, 10000);
    return () => { if (locationRef.current) clearInterval(locationRef.current); };
  }, [onShift]);

  // Wait timer
  useEffect(() => {
    if (waitSecs === null) return;
    const t = setInterval(() => setWaitSecs(p => (p !== null && p > 0 ? p - 1 : 0)), 1000);
    return () => clearInterval(t);
  }, [waitSecs !== null]);

  const checkIn = async () => {
    if (!vehicleId.trim()) return;
    await api.post('/drivers/shift/checkin', { vehicle_identifier: vehicleId });
    setOnShift(true);
  };
  const checkOut = async () => {
    await api.post('/drivers/shift/checkout');
    setOnShift(false); setRide(null);
  };
  const updateStatus = async (status: string) => {
    if (!ride) return;
    setUpdating(true);
    try { await api.patch(`/rides/${ride.ride_id}/status`, { status }); }
    finally { setUpdating(false); }
  };
  const markNoShow = async () => {
    if (!ride) return;
    await api.patch(`/rides/${ride.ride_id}/status`, { status: 'NO_SHOW' });
    setRide(null); setWaitSecs(null);
  };
  const sendMessage = async () => {
    if (!message.trim() || !ride) return;
    await api.post(`/rides/${ride.ride_id}/message`, { message_content: message });
    setMessage('');
  };

  // ── Not on shift ─────────────────────────────────────────────────────────
  if (!onShift) return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
      <div className="card w-full max-w-sm">
        <h2 className="text-xl font-bold text-navy mb-1">Start Your Shift</h2>
        <p className="text-sm text-gray-500 mb-5">Enter your vehicle ID to go on shift.</p>
        <input value={vehicleId} onChange={e => setVehicleId(e.target.value)}
          placeholder="Vehicle ID (e.g. VAN-01)"
          className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm mb-4" />
        <button onClick={checkIn} disabled={!vehicleId.trim()} className="btn-primary mb-3">Start Shift</button>
        <p className="text-center text-xs text-amber-600 font-medium">⚠️ Do not use your phone while driving.</p>
      </div>
    </div>
  );

  const nextStatus = ride ? VALID_NEXT[ride.ride_status] : null;

  // ── On shift ──────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-gray-50 pb-8 px-4 pt-4 space-y-4">
      <div className="flex items-center justify-between">
        <span className="text-xs bg-green-100 text-green-700 font-semibold px-3 py-1 rounded-full">● On Shift — {user?.first_name}</span>
        <button onClick={checkOut} className="text-xs text-gray-500 border border-gray-200 rounded-full px-3 py-1 hover:bg-gray-100">End Shift</button>
      </div>

      {!ride ? (
        <div className="card text-center py-10">
          <p className="text-4xl mb-3">🚗</p>
          <p className="font-semibold text-navy">Available for rides</p>
          <p className="text-sm text-gray-400 mt-1">Dispatcher will assign your next ride.</p>
        </div>
      ) : (
        <>
          <div className="card">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-bold text-navy text-lg">Active Ride</h2>
              <span className="text-xs bg-gold text-navy font-bold px-2 py-1 rounded-full">{ride.ride_status}</span>
            </div>
            <p className="text-sm text-gray-600 mb-1">👤 Rider: <span className="font-medium">{ride.rider_name ?? 'Rider'}</span></p>
            <p className="text-sm text-gray-600 mb-1">📍 Pickup: {ride.pickup_name ?? ride.pickup_address_text}</p>
            <p className="text-sm text-gray-600 mb-4">🏁 Drop-off: {ride.dropoff_name ?? ride.dropoff_address_text}</p>

            {waitSecs !== null && ride.ride_status === 'ARRIVED' && (
              <div className={`text-center py-2 rounded-xl font-semibold text-sm mb-4 ${waitSecs <= 60 ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'}`}>
                ⏱ Waiting: {Math.floor(waitSecs / 60)}:{String(waitSecs % 60).padStart(2, '0')}
                {waitSecs === 0 && (
                  <button onClick={markNoShow} className="ml-3 bg-red-500 text-white text-xs px-3 py-1 rounded-full">Mark No-Show</button>
                )}
              </div>
            )}

            {nextStatus && (
              <button onClick={() => updateStatus(nextStatus)} disabled={updating}
                className="btn-gold mb-2 text-base font-bold py-4">
                {updating ? 'Updating…' : `▶ ${BTN_LABELS[nextStatus]}`}
              </button>
            )}
          </div>

          {ride && ['ASSIGNED','ON_WAY','ARRIVED','STARTED'].includes(ride.ride_status) && (
            <div className="card">
              <h3 className="text-sm font-semibold text-gray-700 mb-2">Message Rider</h3>
              <div className="space-y-1.5 max-h-28 overflow-y-auto mb-2">
                {messages.map(m => (
                  <div key={m.log_id} className="text-xs bg-gray-100 rounded-lg px-3 py-1.5">
                    <span className="font-medium text-navy">{m.actor_role}: </span>{m.message_content}
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <input value={message} onChange={e => setMessage(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && sendMessage()}
                  placeholder="Message rider…"
                  className="flex-1 border border-gray-200 rounded-xl px-3 py-2 text-sm" />
                <button onClick={sendMessage} className="bg-navy text-white px-4 py-2 rounded-xl text-sm">Send</button>
              </div>
              <div className="flex flex-wrap gap-2 mt-2">
                {["I'm outside","Be there in 2 min","Please come to main entrance"].map(q => (
                  <button key={q} onClick={() => setMessage(q)} className="text-xs border border-gray-200 rounded-full px-3 py-1 text-gray-600 hover:bg-gray-50">{q}</button>
                ))}
              </div>
            </div>
          )}
        </>
      )}
      <p className="text-center text-xs text-amber-600 font-medium pt-2">⚠️ Do not use your phone while driving.</p>
    </div>
  );
};
