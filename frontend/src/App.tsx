import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect } from 'react';
import { useAuthStore } from './store/authStore';
import { initializeIframeAuth } from './lib/iframeAuth';

// Layouts
import AdminLayout from './layouts/AdminLayout';
import UserLayout from './layouts/UserLayout';

// Admin Pages
import AdminDashboard from './pages/admin/Dashboard';
import IncidentManager from './pages/admin/IncidentManager';
import UserManager from './pages/admin/UserManager';
import AdminSettings from './pages/admin/Settings';

// User Pages
import UserDashboard from './pages/user/Dashboard';
import EmergencyContacts from './pages/user/EmergencyContacts';

// Auth
import Login from './pages/Login';

function App() {
  const { user, setUser, setToken } = useAuthStore();

  useEffect(() => {
    // Initialize iframe communication with parent app
    initializeIframeAuth((authData) => {
      setToken(authData.token);
      setUser(authData.user);
    });
  }, [setToken, setUser]);

  if (!user) {
    return <Login />;
  }

  const isAdmin = ['super_admin', 'Guard_officer', 'department_head'].includes(user.role);

  return (
    <BrowserRouter>
      <Routes>
        {isAdmin ? (
          <Route path="/" element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path="incidents" element={<IncidentManager />} />
            <Route path="users" element={<UserManager />} />
            <Route path="settings" element={<AdminSettings />} />
          </Route>
        ) : (
          <Route path="/" element={<UserLayout />}>
            <Route index element={<UserDashboard />} />
            <Route path="contacts" element={<EmergencyContacts />} />
          </Route>
        )}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
