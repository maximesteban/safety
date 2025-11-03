import { Outlet, Link, useLocation } from 'react-router-dom';
import { Shield, Phone, Activity } from 'lucide-react';
import { useAuthStore } from '../store/authStore';

export default function UserLayout() {
  const location = useLocation();
  const { user } = useAuthStore();

  const navigation: { name: string; href: string; icon?: any }[] = [
    { name: 'Status', href: '/', icon: Activity },
    { name: 'Contacts', href: '/contacts', icon: Phone },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Shield className="w-6 h-6 text-danger-600" />
              <h1 className="text-lg font-bold text-gray-900">Guard</h1>
            </div>
            <div className="text-right">
              <p className="text-sm font-medium text-gray-900">{user?.name}</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 overflow-auto pb-20">
        <Outlet />
      </main>

      {/* Bottom navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-4 py-2">
        <div className="flex justify-around">
          {navigation.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.href;
            return (
              <Link
                key={item.name}
                to={item.href}
                className={`flex flex-col items-center gap-1 px-4 py-2 rounded-lg transition-colors ${
                  isActive ? 'text-danger-600' : 'text-gray-600'
                }`}
              >
                {Icon ? (
                  <Icon className="w-6 h-6" />
                ) : (
                  <span className="text-sm font-medium">{item.name}</span>
                )}
                {Icon && <span className="text-xs font-medium">{item.name}</span>}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
