import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './contexts/authStore';
import { Navbar } from './components/Navbar';
import { LoginPage } from './pages/LoginPage';
import { DispatcherView } from './pages/DispatcherView';
import { AdminPanel } from './pages/AdminPanel';

const ProtectedRoute = ({ children, roles }: { children: JSX.Element; roles?: string[] }) => {
  const { token, user } = useAuthStore();
  if (!token) return <Navigate to="/login" replace />;
  if (roles && user && !roles.includes(user.role)) return <Navigate to="/dispatcher" replace />;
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
        <Route path="/" element={<Navigate to={token ? '/dispatcher' : '/login'} replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
