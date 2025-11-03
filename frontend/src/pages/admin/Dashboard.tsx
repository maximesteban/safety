import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, Users, CheckCircle, XCircle, Activity } from 'lucide-react';
import { incidentsApi, usersApi } from '../../lib/api';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [activeIncidents, setActiveIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userStats, setUserStats] = useState({
    safe: 0,
    needAssistance: 0,
    notSafe: 0,
  });
  const [userStatsLoading, setUserStatsLoading] = useState(true);

  useEffect(() => {
    loadActiveIncidents();
    loadUserStats();
  }, []);

  const loadActiveIncidents = async () => {
    try {
      setLoading(true);
      const response = await incidentsApi.getActive();
      setActiveIncidents(response.data);
    } catch (error) {
      console.error('Failed to load incidents:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadUserStats = async () => {
    try {
      setUserStatsLoading(true);
      const response = await usersApi.getAll();
      const users: Array<{
        emergency_status?: 'safe' | 'need_assistance' | 'not_safe' | null;
      }> = response.data || [];

      const counts = users.reduce(
        (acc, user) => {
          switch (user.emergency_status) {
            case 'safe':
              acc.safe += 1;
              break;
            case 'need_assistance':
              acc.needAssistance += 1;
              break;
            case 'not_safe':
              acc.notSafe += 1;
              break;
            default:
              break;
          }
          return acc;
        },
        { safe: 0, needAssistance: 0, notSafe: 0 }
      );

      setUserStats(counts);
    } catch (error) {
      console.error('Failed to load user stats:', error);
    } finally {
      setUserStatsLoading(false);
    }
  };

  const stats = [
    {
      name: 'Active Incidents',
      value: loading ? '...' : activeIncidents.length,
      icon: AlertTriangle,
      color: 'text-red-600 bg-red-100',
      onClick: () => navigate('/incidents'),
    },
    {
      name: 'Not Safe Users',
      value: userStatsLoading ? '...' : userStats.notSafe,
      icon: XCircle,
      color: 'text-red-600 bg-red-100',
      onClick: () => navigate('/users'),
    },
    {
      name: 'Safe Users',
      value: userStatsLoading ? '...' : userStats.safe,
      icon: CheckCircle,
      color: 'text-green-600 bg-green-100',
      onClick: () => navigate('/users'),
    },
    {
      name: 'Need Assistance',
      value: userStatsLoading ? '...' : userStats.needAssistance,
      icon: Users,
      color: 'text-yellow-600 bg-yellow-100',
      onClick: () => navigate('/users'),
    },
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
            <button
              key={stat.name}
              type="button"
              onClick={stat.onClick}
              className="bg-white rounded-lg shadow p-6 text-left transition-transform transform hover:-translate-y-1 focus:outline-none focus:ring-2 focus:ring-danger-500 focus:ring-offset-2 focus:ring-offset-gray-100"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{stat.name}</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">{stat.value}</p>
                </div>
                <div className={`p-3 rounded-lg ${stat.color}`}>
                  <Icon className="w-6 h-6" />
                </div>
              </div>
            </button>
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
