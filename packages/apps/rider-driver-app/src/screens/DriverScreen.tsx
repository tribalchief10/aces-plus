import React, { useEffect, useState, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { Ride } from '@aces-plus/types';
import api from '../services/api';
import { useAuthStore } from '../contexts/authStore';
import { requestNotificationPermission, showNotification, playAlert } from '../utils/notify';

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

  useEffect(() => { requestNotificationPermission(); }, []);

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

  useEffect(() => {
    if (!token || !onShift) return;
    const s = io(SOCKET_URL, { auth: { token } });
    socketRef.current = s;
    s.on('ride_status_update', ({ ride: updated }) => {
      setRide(updated);
      if (updated.ride_status === 'ASSIGNED') {
        playAlert('urgent');
        showNotification('New Ride Assigned', `Pick up ${updated.rider_name ?? 'a rider'} at ${updated.pickup_name ?? 'pickup location'}`);
      }
      if (updated.ride_status === 'ARRIVED') setWaitSecs(300);
      if (['COMPLETED','CANCELLED','NO_SHOW'].includes(updated.ride_status)) {
        setRide(null); setWaitSecs(null);
      }
    });
    s.on('new_message', (msg) => setMessages(prev => [...prev, msg]));
    if (ride) s.emit('join_ride', ride.ride_id);
    return () => { s.disconnect(); };
  }, [token, onShift, ride?.ride_id]);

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
  const triggerEmergency = async () => {
    if (!ride) return;
    if (!confirm('Trigger emergency alert? Dispatchers will be notified immediately.')) return;
    navigator.geolocation.getCurrentPosition(
      async (pos) => { await api.post(`/rides/${ride.ride_id}/emergency`, { latitude: pos.coords.latitude, longitude: pos.coords.longitude }); },
      async () => { await api.post(`/rides/${ride.ride_id}/emergency`, { latitude: 0, longitude: 0 }); }
    );
  };

  // ── Not on shift ────────────────────────────────────────────────────────────
  if (!onShift) return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
      <div className="w-full max-w-sm">
        {/* Logo mark */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-navy mb-3">
            <span className="text-gold font-bold text-xl">A+</span>
          </div>
          <h2 className="text-xl font-bold text-navy">Start Your Shift</h2>
          <p className="text-sm text-gray-400 mt-1">Enter your vehicle ID to go on shift</p>
        </div>
        <div className="card">
          <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">Select Your Vehicle</label>
          <div className="grid grid-cols-3 gap-2 mb-4">
            {['Blue Van', 'Black Van', 'Backup'].map(v => (
              <button key={v} onClick={() => setVehicleId(v)}
                className={`py-3 px-2 rounded-xl border text-sm font-medium transition-colors text-center ${vehicleId === v ? 'bg-navy text-white border-navy' : 'border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
                🚐 {v}
              </button>
            ))}
          </div>
          <button onClick={checkIn} disabled={!vehicleId} className="btn-primary">
            Start Shift
          </button>
        </div>
        <p className="text-center text-xs text-amber-600 font-medium mt-4">⚠️ Do not use your phone while driving.</p>
      </div>
    </div>
  );

  const nextStatus = ride ? VALID_NEXT[ride.ride_status] : null;

  // ── On shift ────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-gray-50 pb-10">
      {/* Shift header bar */}
      <div className="bg-white border-b border-gray-100 px-4 py-3">
        <div className="max-w-lg mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-green-500 inline-block"></span>
            <span className="text-sm font-semibold text-gray-700">On Shift</span>
            {user?.avatar_url
              ? <img src={user.avatar_url} alt="" className="w-6 h-6 rounded-full object-cover ml-1" />
              : <span className="text-sm text-gray-500">— {user?.first_name}</span>
            }
          </div>
          <button onClick={checkOut}
            className="text-xs text-red-500 border border-red-200 rounded-full px-3 py-1 hover:bg-red-50 transition-colors font-medium">
            End Shift
          </button>
        </div>
      </div>

      <div className="max-w-lg mx-auto px-4 pt-4 space-y-3">
        {!ride ? (
          /* Empty state */
          <div className="card text-center py-12">
            <div className="w-16 h-16 rounded-2xl bg-navy/5 flex items-center justify-center mx-auto mb-4">
              <span className="text-3xl">🚗</span>
            </div>
            <p className="font-bold text-navy text-base">Available for rides</p>
            <p className="text-sm text-gray-400 mt-1">Dispatcher will assign your next ride.</p>
            <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse"></span>
              <span className="text-xs text-gray-400">Listening for assignments…</span>
            </div>
          </div>
        ) : (
          <>
            {/* Active ride card */}
            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-bold text-navy text-base">Active Ride</h2>
                <span className="text-xs bg-gold/20 text-navy font-bold px-2.5 py-1 rounded-full">{ride.ride_status.replace('_', ' ')}</span>
              </div>

              <div className="flex items-center gap-3 mb-4 p-2.5 bg-gray-50 rounded-xl">
                <div className="w-9 h-9 rounded-full bg-navy flex items-center justify-center text-white text-sm font-bold">
                  {(ride.rider_name ?? 'R')[0]}
                </div>
                <div>
                  <p className="text-xs text-gray-400">Rider</p>
                  <p className="text-sm font-semibold text-navy">{ride.rider_name ?? 'Rider'}</p>
                </div>
              </div>

              <div className="space-y-1.5 mb-4">
                <p className="text-sm text-gray-600">📍 <span className="font-medium">{ride.pickup_name ?? ride.pickup_address_text}</span></p>
                <p className="text-sm text-gray-600">🏁 <span className="font-medium">{ride.dropoff_name ?? ride.dropoff_address_text}</span></p>
              </div>

              {waitSecs !== null && ride.ride_status === 'ARRIVED' && (
                <div className={`text-center py-2.5 rounded-xl font-semibold text-sm mb-4 ${waitSecs <= 60 ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'}`}>
                  ⏱ Waiting: {Math.floor(waitSecs / 60)}:{String(waitSecs % 60).padStart(2, '0')}
                  {waitSecs === 0 && (
                    <button onClick={markNoShow} className="ml-3 bg-red-500 text-white text-xs px-3 py-1 rounded-full">Mark No-Show</button>
                  )}
                </div>
              )}

              {nextStatus && (
                <button onClick={() => updateStatus(nextStatus)} disabled={updating} className="btn-gold text-base font-bold py-3.5">
                  {updating ? 'Updating…' : `▶ ${BTN_LABELS[nextStatus]}`}
                </button>
              )}
            </div>

            {/* Messaging card */}
            {['ASSIGNED','ON_WAY','ARRIVED','STARTED'].includes(ride.ride_status) && (
              <div className="card">
                <h3 className="text-sm font-semibold text-navy mb-2">Message Rider</h3>
                <div className="space-y-1.5 max-h-28 overflow-y-auto mb-2">
                  {messages.map(m => (
                    <div key={m.log_id} className="text-xs bg-gray-50 border border-gray-100 rounded-lg px-3 py-1.5">
                      <span className="font-semibold text-navy">{m.actor_role}: </span>{m.message_content}
                    </div>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input value={message} onChange={e => setMessage(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && sendMessage()}
                    placeholder="Message rider…"
                    className="flex-1 border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-navy/20" />
                  <button onClick={sendMessage} className="bg-navy text-white px-4 py-2 rounded-xl text-sm font-medium">Send</button>
                </div>
                <div className="flex flex-wrap gap-2 mt-2">
                  {["I'm outside", "Be there in 2 min", "Please come to main entrance"].map(q => (
                    <button key={q} onClick={() => setMessage(q)} className="text-xs border border-gray-200 rounded-full px-3 py-1 text-gray-500 hover:bg-gray-50 transition-colors">{q}</button>
                  ))}
                </div>
              </div>
            )}

            {/* Emergency */}
            <button onClick={triggerEmergency}
              className="flex items-center justify-center gap-2 w-full bg-red-500 hover:bg-red-600 text-white font-semibold py-3 rounded-xl transition-colors">
              🚨 Emergency
            </button>
          </>
        )}

        <p className="text-center text-xs text-amber-600 font-medium pt-1">⚠️ Do not use your phone while driving.</p>
      </div>
    </div>
  );
};
