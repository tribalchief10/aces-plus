import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './contexts/authStore';
import { Navbar } from './components/Navbar';
import { LoginPage } from './pages/LoginPage';
import { DispatcherView } from './pages/DispatcherView';
import { AdminPanel } from './pages/AdminPanel';

const ProtectedRoute = ({ children, roles }: { children: JSX.Element; roles?: string[] }) => {
  const { token, user } = useAuthStore();
  if (!token) return <Navigate to="/login" replace />;
  if (roles && user && !roles.includes(user.role)) {
    if (user.role === 'Rider') return <Navigate to="/no-access" replace />;
    return <Navigate to="/admin" replace />;
  }
  return children;
};

const App = () => {
  const { token } = useAuthStore();
  return (
    <BrowserRouter>
      {token && <Navbar />}
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/auth/callback" element={<LoginPage />} />
        <Route path="/dispatcher" element={
          <ProtectedRoute roles={['Dispatcher', 'Admin', 'MasterAdmin']}>
            <DispatcherView />
          </ProtectedRoute>
        } />
        <Route path="/admin" element={
          <ProtectedRoute roles={['Admin', 'MasterAdmin']}>
            <AdminPanel />
          </ProtectedRoute>
        } />
        <Route path="/no-access" element={
          <div className="min-h-screen bg-navy flex items-center justify-center p-6">
            <div className="bg-white rounded-2xl p-8 max-w-sm w-full text-center shadow-2xl">
              <div className="w-14 h-14 rounded-full bg-gold/20 flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">🚐</span>
              </div>
              <h1 className="text-xl font-bold text-navy mb-2">Wrong App</h1>
              <p className="text-gray-500 text-sm mb-6">This is the dispatcher portal. Riders should use the <strong>ACES+ Rider App</strong> instead.</p>
              <button onClick={() => { useAuthStore.getState().logout(); window.location.href = '/login'; }}
                className="text-sm text-gray-400 hover:text-navy transition-colors">
                Sign out
              </button>
            </div>
          </div>
        } />
        <Route path="/" element={<Navigate to={token ? (useAuthStore.getState().user?.role === 'MasterAdmin' ? '/admin' : '/dispatcher') : '/login'} replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
