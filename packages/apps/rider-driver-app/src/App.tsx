import { BrowserRouter, Routes, Route, Navigate, useSearchParams, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { useAuthStore } from './contexts/authStore';
import { RideRequestScreen } from './screens/RideRequestScreen';
import { RideTrackingScreen } from './screens/RideTrackingScreen';
import { RideHistoryScreen } from './screens/RideHistoryScreen';
import api from './services/api';

const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:4000/api').replace('/api', '');

const LoginPage = () => {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { setAuth, token } = useAuthStore();

  useEffect(() => {
    const t = params.get('token');
    if (!t) return;
    api.get('/auth/me', { headers: { Authorization: `Bearer ${t}` } })
      .then(({ data }) => { setAuth(t, data.user); navigate('/'); })
      .catch(() => {});
  }, [params]);

  useEffect(() => { if (token && !params.get('token')) navigate('/'); }, [token]);

  return (
    <div className="min-h-screen bg-navy flex items-center justify-center p-5">
      <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-navy mb-4">
            <span className="text-gold font-bold text-2xl">A+</span>
          </div>
          <h1 className="text-2xl font-bold text-navy">ACES+</h1>
          <p className="text-gray-400 text-sm mt-1">Augustana Campus Rides</p>
        </div>
        <button
          onClick={() => window.location.href = `${API_BASE}/api/auth/google`}
          className="w-full flex items-center justify-center gap-3 bg-white border border-gray-200 rounded-xl py-3 px-4 font-medium text-gray-700 hover:bg-gray-50 hover:shadow-sm transition-all"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
          </svg>
          Continue with Google
        </button>
        <p className="text-center text-xs text-gray-400 mt-4">@augustana.edu accounts only</p>
      </div>
    </div>
  );
};

const RiderHome = () => {
  const [activeRideId, setActiveRideId] = useState<string | null>(null);
  const [showHistory, setShowHistory] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    api.get('/rides')
      .then(({ data }) => {
        const active = data.rides.find((r: any) =>
          !['COMPLETED', 'CANCELLED', 'NO_SHOW'].includes(r.ride_status)
        );
        if (active) setActiveRideId(active.ride_id);
      })
      .finally(() => setChecking(false));
  }, []);

  if (checking) return <div className="flex items-center justify-center h-64 text-gray-400">Loading…</div>;
  if (showHistory) return <RideHistoryScreen onBack={() => setShowHistory(false)} />;
  return activeRideId
    ? <RideTrackingScreen rideId={activeRideId} onRideComplete={() => setActiveRideId(null)} />
    : <RideRequestScreen onRideRequested={setActiveRideId} onShowHistory={() => setShowHistory(true)} />;
};

const ProtectedRoute = ({ children }: { children: JSX.Element }) => {
  const { token } = useAuthStore();
  return token ? children : <Navigate to="/login" replace />;
};

const App = () => {
  const { user, logout } = useAuthStore();

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/auth/callback" element={<LoginPage />} />
        <Route path="/" element={
          <ProtectedRoute>
            <>
              {/* Top bar */}
              <header className="bg-navy text-white h-12 flex items-center justify-between px-4 shadow-md">
                <span className="text-gold font-bold">ACES+</span>
                <div className="flex items-center gap-3">
                  <span className="text-xs bg-gold text-navy font-bold px-2 py-0.5 rounded-full">{user?.role}</span>
                  <button onClick={logout} className="text-xs text-white/60 hover:text-white">Sign Out</button>
                </div>
              </header>
              <RiderHome />
            </>
          </ProtectedRoute>
        } />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
