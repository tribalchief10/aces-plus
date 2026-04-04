import { useEffect, useState } from 'react';
import api from '../api/client';
import { useAuthStore } from '../contexts/authStore';

interface UserRow { user_id: string; email: string; first_name: string; last_name: string; role: string; is_active: boolean; }
interface Location { location_id: string; location_name: string; latitude: number; longitude: number; is_active: boolean; }

export const AdminPanel = () => {
  const { user } = useAuthStore();
  const assignableRoles = user?.role === 'MasterAdmin'
    ? ['Rider', 'Dispatcher', 'Admin']
    : ['Rider', 'Dispatcher'];
  const roleLabel = (r: string) => r === 'Admin' ? 'Director' : r;
  const [users, setUsers] = useState<UserRow[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [analytics, setAnalytics] = useState<any>(null);
  const [tab, setTab] = useState<'users' | 'locations' | 'analytics'>('users');
  const [newLoc, setNewLoc] = useState({ location_name: '', latitude: '', longitude: '' });

  const fetchAll = async () => {
    const [u, l, a] = await Promise.all([
      api.get('/admin/users'), api.get('/admin/locations'), api.get('/admin/analytics'),
    ]);
    setUsers(u.data.users); setLocations(l.data.locations); setAnalytics(a.data);
  };
  useEffect(() => { fetchAll(); }, []);

  const updateRole = async (id: string, role: string) => {
    await api.patch(`/admin/users/${id}/role`, { role }); fetchAll();
  };
  const toggleStatus = async (id: string) => {
    await api.patch(`/admin/users/${id}/status`); fetchAll();
  };
  const addLocation = async () => {
    if (!newLoc.location_name || !newLoc.latitude || !newLoc.longitude) return;
    await api.post('/admin/locations', { ...newLoc, latitude: parseFloat(newLoc.latitude), longitude: parseFloat(newLoc.longitude) });
    setNewLoc({ location_name: '', latitude: '', longitude: '' }); fetchAll();
  };
  const toggleLocation = async (id: string, current: boolean) => {
    await api.patch(`/admin/locations/${id}`, { is_active: !current }); fetchAll();
  };

  const TAB = 'px-4 py-2 text-sm font-medium rounded-lg transition-colors';
  const ACTIVE_TAB = `${TAB} bg-navy text-white`;
  const INACTIVE_TAB = `${TAB} text-gray-600 hover:bg-gray-100`;

  return (
    <div className="max-w-5xl mx-auto p-6">
      <h1 className="text-2xl font-bold text-navy mb-6">Director Panel</h1>
      <div className="flex gap-2 mb-6">
        {(['users','locations','analytics'] as const).map(t => (
          <button key={t} onClick={() => setTab(t)} className={tab === t ? ACTIVE_TAB : INACTIVE_TAB}>
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
        <a href="/api/admin/export/rides.csv" className="ml-auto btn-secondary text-sm py-2">⬇ Export CSV</a>
      </div>

      {tab === 'users' && (
        <div className="card overflow-hidden p-0">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>{['Name','Email','Role','Status','Actions'].map(h => <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">{h}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {users.map(u => (
                <tr key={u.user_id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium">{u.first_name} {u.last_name}</td>
                  <td className="px-4 py-3 text-gray-500 text-xs">{u.email}</td>
                  <td className="px-4 py-3">
                    {u.role === 'MasterAdmin'
                      ? <span className="text-xs font-semibold text-navy">MasterAdmin</span>
                      : <select value={u.role} onChange={e => updateRole(u.user_id, e.target.value)}
                          className="text-xs border border-gray-200 rounded px-2 py-1">
                          {assignableRoles.map(r => <option key={r} value={r}>{roleLabel(r)}</option>)}
                        </select>
                    }
                  </td>
                  <td className="px-4 py-3">
                    <span className={`status-badge ${u.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {u.is_active ? 'Active' : 'Disabled'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <button onClick={() => toggleStatus(u.user_id)} className="text-xs text-gray-500 hover:text-red-500 transition-colors">
                      {u.is_active ? 'Disable' : 'Enable'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'locations' && (
        <div>
          <div className="card mb-4">
            <h3 className="font-semibold text-gray-800 mb-3 text-sm">Add New Location</h3>
            <div className="flex gap-2 flex-wrap">
              <input placeholder="Building name" value={newLoc.location_name} onChange={e => setNewLoc(p => ({...p, location_name: e.target.value}))}
                className="border border-gray-200 rounded-lg px-3 py-2 text-sm flex-1 min-w-40" />
              <input placeholder="Latitude" value={newLoc.latitude} onChange={e => setNewLoc(p => ({...p, latitude: e.target.value}))}
                className="border border-gray-200 rounded-lg px-3 py-2 text-sm w-32" />
              <input placeholder="Longitude" value={newLoc.longitude} onChange={e => setNewLoc(p => ({...p, longitude: e.target.value}))}
                className="border border-gray-200 rounded-lg px-3 py-2 text-sm w-32" />
              <button onClick={addLocation} className="btn-primary text-sm">Add</button>
            </div>
          </div>
          <div className="card overflow-hidden p-0">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>{['Name','Lat','Lng','Status',''].map(h => <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">{h}</th>)}</tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {locations.map(l => (
                  <tr key={l.location_id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium">{l.location_name}</td>
                    <td className="px-4 py-3 text-gray-500 text-xs">{l.latitude}</td>
                    <td className="px-4 py-3 text-gray-500 text-xs">{l.longitude}</td>
                    <td className="px-4 py-3"><span className={`status-badge ${l.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>{l.is_active ? 'Active' : 'Inactive'}</span></td>
                    <td className="px-4 py-3"><button onClick={() => toggleLocation(l.location_id, l.is_active)} className="text-xs text-gray-500 hover:text-navy transition-colors">{l.is_active ? 'Deactivate' : 'Activate'}</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'analytics' && analytics && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {[
            { label: 'Total Rides', value: analytics.total_rides },
            { label: 'Avg Wait (min)', value: analytics.avg_wait_min },
            { label: 'Active Now', value: analytics.status_breakdown?.find((s: any) => s.ride_status === 'STARTED')?.count ?? 0 },
            { label: 'Completed', value: analytics.status_breakdown?.find((s: any) => s.ride_status === 'COMPLETED')?.count ?? 0 },
          ].map(stat => (
            <div key={stat.label} className="card text-center">
              <p className="text-3xl font-bold text-navy">{stat.value}</p>
              <p className="text-xs text-gray-500 mt-1">{stat.label}</p>
            </div>
          ))}
          <div className="card col-span-2">
            <h3 className="text-sm font-semibold text-gray-700 mb-2">Top Pickup Locations</h3>
            {analytics.top_pickups?.map((p: any) => (
              <div key={p.location_name} className="flex justify-between text-sm py-1 border-b border-gray-100 last:border-0">
                <span className="text-gray-700">{p.location_name}</span>
                <span className="font-semibold text-navy">{p.count} rides</span>
              </div>
            ))}
          </div>
          <div className="card col-span-2">
            <h3 className="text-sm font-semibold text-gray-700 mb-2">Driver Utilization</h3>
            {analytics.driver_utilization?.map((d: any) => (
              <div key={d.driver_name} className="flex justify-between text-sm py-1 border-b border-gray-100 last:border-0">
                <span className="text-gray-700">{d.driver_name}</span>
                <span className="font-semibold text-navy">{d.rides_completed} completed</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
