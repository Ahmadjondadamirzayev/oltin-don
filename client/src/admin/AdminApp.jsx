import { useEffect, useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { api } from '../api';
import { adminPath } from '../adminPath';
import { Loader } from '../components/States';
import { AdminUIProvider } from './AdminUI';
import AdminLayout from './AdminLayout';
import Login from './Login';
import Dashboard from './Dashboard';
import MenuAdmin from './MenuAdmin';
import ReservationsAdmin from './ReservationsAdmin';
import MessagesAdmin from './MessagesAdmin';
import GalleryAdmin from './GalleryAdmin';
import ReviewsAdmin from './ReviewsAdmin';
import SettingsAdmin from './SettingsAdmin';
import ChangePassword from './ChangePassword';
import './admin.css';

/** Private area. Authentication is verified against an httpOnly JWT cookie. */
export default function AdminApp() {
  const [admin, setAdmin] = useState(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let active = true;
    api.get('/admin/me')
      .then((data) => { if (active) setAdmin(data); })
      .catch(() => { if (active) setAdmin(null); })
      .finally(() => { if (active) setChecking(false); });
    return () => { active = false; };
  }, []);

  if (checking) return <div className="admin-boot"><Loader /></div>;

  return (
    <AdminUIProvider>
      {!admin ? (
        <Login onSuccess={setAdmin} />
      ) : (
        <AdminLayout admin={admin} onLogout={() => setAdmin(null)}>
          <Routes>
            <Route index element={<Dashboard />} />
            <Route path="menyu" element={<MenuAdmin />} />
            <Route path="band-qilishlar" element={<ReservationsAdmin />} />
            <Route path="xabarlar" element={<MessagesAdmin />} />
            <Route path="galereya" element={<GalleryAdmin />} />
            <Route path="sharhlar" element={<ReviewsAdmin />} />
            <Route path="sozlamalar" element={<SettingsAdmin />} />
            <Route path="parol" element={<ChangePassword />} />
            <Route path="*" element={<Navigate to={adminPath} replace />} />
          </Routes>
        </AdminLayout>
      )}
    </AdminUIProvider>
  );
}
