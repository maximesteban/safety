import { useState } from 'react';
import { Shield, User, UserCog } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { mockUsers } from '../lib/mockData';

const useMockApi = import.meta.env.VITE_USE_FAKE_API === 'true';

const USERS = useMockApi
  ? (() => {
      const adminUser = mockUsers.find((user) => user.role === 'super_admin');
      const generalUser = mockUsers.find((user) => user.role === 'user');
      return [
        adminUser && { email: adminUser.email, name: adminUser.name, role: 'Admin', icon: UserCog },
        generalUser && { email: generalUser.email, name: generalUser.name, role: 'User', icon: User },
      ].filter(Boolean) as Array<{ email: string; name: string; role: string; icon: LucideIcon }>;
    })()
  : [
      { email: 'admin@Guard.local', name: 'Administrator', role: 'Admin', icon: UserCog },
      { email: 'john@Guard.local', name: 'John Doe (User)', role: 'User', icon: User },
    ];

export default function Login() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { setToken, setUser } = useAuthStore();

  const handleLogin = async (email: string) => {
    setLoading(true);
    setError('');

    try {
      if (useMockApi) {
        const user = mockUsers.find((mockUser) => mockUser.email === email) || mockUsers[0];
        setToken(`mock-token-${user.id}`);
        setUser({
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          phone: user.phone,
          department: user.department,
        });
      } else {
        const response = await fetch('http://localhost:3000/api/auth/fake-token', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ email }),
        });

        if (!response.ok) {
          throw new Error('Failed to login');
        }

        const data = await response.json();
        setToken(data.token);
        setUser(data.user);
      }
    } catch (err) {
      console.error('Login error:', err);
      setError(
        useMockApi
          ? 'Failed to login with demo data. Please refresh and try again.'
          : 'Failed to login. Make sure the backend is running on port 3000.',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-danger-500 to-danger-700 p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-danger-100 rounded-full mb-4">
            <Shield className="w-8 h-8 text-danger-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Guard WebApp</h1>
          <p className="text-gray-600 mt-2">Emergency Management System</p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600">
            {error}
          </div>
        )}

        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-3">
            Select User
          </h2>

          {USERS.map((user) => {
            const Icon = user.icon;
            return (
              <button
                key={user.email}
                onClick={() => handleLogin(user.email)}
                disabled={loading}
                className="w-full flex items-center gap-4 p-4 rounded-lg border-2 border-gray-200 hover:border-danger-500 hover:bg-danger-50 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <div className="flex-shrink-0 w-12 h-12 rounded-full bg-danger-100 flex items-center justify-center">
                  <Icon className="w-6 h-6 text-danger-600" />
                </div>
                <div className="text-left flex-1">
                  <p className="font-semibold text-gray-900">{user.name}</p>
                  <p className="text-sm text-gray-500">{user.email}</p>
                </div>
                <div className="flex-shrink-0">
                  <span className="px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700">
                    {user.role}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {loading && (
          <div className="mt-6 text-center">
            <div className="inline-flex items-center gap-2 text-sm text-gray-600">
              <div className="w-4 h-4 border-2 border-danger-600 border-t-transparent rounded-full animate-spin"></div>
              <span>Logging in...</span>
            </div>
          </div>
        )}

        <div className="mt-8 pt-6 border-t border-gray-200">
          <p className="text-xs text-center text-gray-500">
            Development Mode - No password required
          </p>
        </div>
      </div>
    </div>
  );
}
