import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../contexts/authStore';

export const Navbar = () => {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const isAdmin = user?.role === 'Admin' || user?.role === 'MasterAdmin';
  const isMasterAdmin = user?.role === 'MasterAdmin';

  return (
    <header className="bg-navy text-white h-14 flex items-center justify-between px-6 shadow-md z-50">
      <div className="flex items-center gap-6">
        <span className="text-gold font-bold text-lg tracking-wide">ACES+</span>
        <nav className="flex items-center gap-1">
          {!isMasterAdmin && (
            <Link to="/dispatcher" className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${location.pathname === '/dispatcher' ? 'bg-white/10 text-white' : 'text-white/60 hover:text-white'}`}>
              Dispatch
            </Link>
          )}
          {isAdmin && (
            <Link to="/admin" className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${location.pathname === '/admin' ? 'bg-white/10 text-white' : 'text-white/60 hover:text-white'}`}>
              Director
            </Link>
          )}
        </nav>
      </div>
      <div className="flex items-center gap-4">
        {user && (
          <>
            <span className="text-sm text-white/70 hidden sm:block">{user.first_name} {user.last_name}</span>
            <span className="text-xs bg-gold text-navy font-bold px-2 py-0.5 rounded-full">{user.role === 'Admin' ? 'Director' : user.role}</span>
            <button onClick={() => { logout(); navigate('/login'); }} className="text-sm text-white/60 hover:text-white transition-colors">
              Sign Out
            </button>
          </>
        )}
      </div>
    </header>
  );
};
