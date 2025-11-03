import { useState, useEffect } from 'react';
import { AlertTriangle, Users, CheckCircle, XCircle, Activity } from 'lucide-react';
import { incidentsApi } from '../../lib/api';

export default function AdminDashboard() {
  const [activeIncidents, setActiveIncidents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadActiveIncidents();
  }, []);

  const loadActiveIncidents = async () => {
    try {
      const response = await incidentsApi.getActive();
      setActiveIncidents(response.data);
    } catch (error) {
      console.error('Failed to load incidents:', error);
    } finally {
      setLoading(false);
    }
  };

  const stats = [
    { name: 'Active Incidents', value: '0', icon: AlertTriangle, color: 'text-red-600 bg-red-100' },
    { name: 'Total Users', value: '0', icon: Users, color: 'text-blue-600 bg-blue-100' },
    { name: 'Safe Users', value: '0', icon: CheckCircle, color: 'text-green-600 bg-green-100' },
    { name: 'Need Assistance', value: '0', icon: XCircle, color: 'text-yellow-600 bg-yellow-100' },
  ];

  return (
    <div className="p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-2">Real-time emergency management overview</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.name} className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{stat.name}</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">{stat.value}</p>
                </div>
                <div className={`p-3 rounded-lg ${stat.color}`}>
                  <Icon className="w-6 h-6" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Active Incidents */}
      <div className="bg-white rounded-lg shadow">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-900">Active Incidents</h2>
            <Activity className="w-5 h-5 text-gray-400" />
          </div>
        </div>
        <div className="p-6">
          {loading ? (
            <p className="text-center text-gray-500 py-8">Loading...</p>
          ) : activeIncidents.length === 0 ? (
            <div className="text-center py-12">
              <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-4" />
              <p className="text-gray-600 font-medium">No active incidents</p>
              <p className="text-sm text-gray-500 mt-1">All clear - system is safe</p>
            </div>
          ) : (
            <div className="space-y-4">
              {activeIncidents.map((incident: any) => (
                <div key={incident.id} className="border border-gray-200 rounded-lg p-4">
                  <h3 className="font-medium text-gray-900">{incident.title}</h3>
                  <p className="text-sm text-gray-600 mt-1">{incident.description}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
