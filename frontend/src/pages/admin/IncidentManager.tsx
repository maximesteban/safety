import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  AlertTriangle,
  Plus,
  Search,
  Filter,
  X,
  Flame,
  Droplets,
  Zap,
  AlertCircle,
  MapPin,
  Users,
  Clock,
  CheckCircle,
  XCircle,
  Activity,
  Building2,
} from 'lucide-react';

interface Incident {
  id: string;
  title: string;
  description: string;
  type: string;
  is_drill: boolean;
  requires_response: boolean; // Actionable vs Informative
  status: string;
  severity: string;
  latitude?: number;
  longitude?: number;
  address?: string;
  department?: string;
  created_at: string;
  resolved_at?: string;
  resolution_notes?: string;
}

const incidentTypeIcons: Record<string, any> = {
  fire: Flame,
  earthquake: Activity,
  flood: Droplets,
  active_shooter: AlertTriangle,
  evacuation: Users,
  medical: AlertCircle,
  chemical_spill: Droplets,
  power_outage: Zap,
  security_threat: AlertCircle,
  weather: Activity,
  other: AlertCircle,
};

const severityColors = {
  low: 'bg-blue-100 text-blue-800 border-blue-300',
  medium: 'bg-yellow-100 text-yellow-800 border-yellow-300',
  high: 'bg-orange-100 text-orange-800 border-orange-300',
  critical: 'bg-red-100 text-red-800 border-red-300',
};

const statusColors = {
  active: 'bg-green-100 text-green-800 border-green-300',
  resolved: 'bg-gray-100 text-gray-600 border-gray-300',
  cancelled: 'bg-red-100 text-red-600 border-red-300',
};

export default function IncidentManager() {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [severityFilter, setSeverityFilter] = useState<string>('all');
  const [showCreateModal, setShowCreateModal] = useState(false);

  // Create form state
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    type: 'fire',
    is_drill: false,
    requires_response: true, // Default to actionable
    severity: 'medium',
    address: '',
    department: '',
  });

  useEffect(() => {
    fetchIncidents();
  }, []);

  const fetchIncidents = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('auth_token');
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

      const response = await fetch(`${API_URL}/incidents`, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch incidents');
      }

      const data = await response.json();
      setIncidents(data);
      setError('');
    } catch (err) {
      console.error('Error fetching incidents:', err);
      setError('Failed to load incidents. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateIncident = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('auth_token');
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

      const response = await fetch(`${API_URL}/incidents`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        throw new Error('Failed to create incident');
      }

      await fetchIncidents();
      setShowCreateModal(false);
      setFormData({
        title: '',
        description: '',
        type: 'fire',
        is_drill: false,
        requires_response: true,
        severity: 'medium',
        address: '',
        department: '',
      });
    } catch (err) {
      console.error('Error creating incident:', err);
      alert('Failed to create incident. Please try again.');
    }
  };

  const handleResolveIncident = async (id: string) => {
    const notes = prompt('Enter resolution notes (optional):');
    if (notes === null) return; // User cancelled

    try {
      const token = localStorage.getItem('auth_token');
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

      const response = await fetch(`${API_URL}/incidents/${id}/resolve`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ notes }),
      });

      if (!response.ok) {
        throw new Error('Failed to resolve incident');
      }

      await fetchIncidents();
    } catch (err) {
      console.error('Error resolving incident:', err);
      alert('Failed to resolve incident. Please try again.');
    }
  };

  const filteredIncidents = incidents.filter((incident) => {
    const matchesSearch =
      searchQuery === '' ||
      incident.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      incident.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (incident.address && incident.address.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesType = typeFilter === 'all' || incident.type === typeFilter;
    const matchesStatus = statusFilter === 'all' || incident.status === statusFilter;
    const matchesSeverity = severityFilter === 'all' || incident.severity === severityFilter;

    return matchesSearch && matchesType && matchesStatus && matchesSeverity;
  });

  const formatType = (type: string) => {
    return type
      .split('_')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getRelativeTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${diffDays}d ago`;
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-center h-64">
          <div className="flex flex-col items-center gap-4">
            <div className="w-12 h-12 border-4 border-danger-600 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-gray-600">Loading incidents...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
            <AlertTriangle className="w-8 h-8 text-danger-600" />
            Incident Manager
          </h1>
          <p className="text-gray-600 mt-2">Create and manage emergency drills and incidents</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-danger-600 text-white rounded-lg hover:bg-danger-700 transition-colors shadow-md"
        >
          <Plus className="w-5 h-5" />
          Create Incident
        </button>
      </div>

      {/* Error Message */}
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
          <div className="flex-1">
            <p className="text-red-800 font-medium">Error</p>
            <p className="text-red-600 text-sm">{error}</p>
          </div>
          <button
            onClick={fetchIncidents}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm"
          >
            Retry
          </button>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <p className="text-sm text-gray-600">Total Incidents</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{incidents.length}</p>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-green-200 p-4">
          <p className="text-sm text-gray-600">Active</p>
          <p className="text-2xl font-bold text-green-600 mt-1">
            {incidents.filter((i) => i.status === 'active').length}
          </p>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-orange-200 p-4">
          <p className="text-sm text-gray-600">Actionable</p>
          <p className="text-2xl font-bold text-orange-600 mt-1">
            {incidents.filter((i) => i.requires_response).length}
          </p>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-red-200 p-4">
          <p className="text-sm text-gray-600">Critical</p>
          <p className="text-2xl font-bold text-red-600 mt-1">
            {incidents.filter((i) => i.severity === 'critical').length}
          </p>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-blue-200 p-4">
          <p className="text-sm text-gray-600">Drills</p>
          <p className="text-2xl font-bold text-blue-600 mt-1">
            {incidents.filter((i) => i.is_drill).length}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search incidents..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-danger-500 focus:border-transparent"
            />
          </div>

          {/* Type Filter */}
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-danger-500 focus:border-transparent appearance-none"
            >
              <option value="all">All Types</option>
              <option value="fire">Fire</option>
              <option value="earthquake">Earthquake</option>
              <option value="flood">Flood</option>
              <option value="active_shooter">Active Shooter</option>
              <option value="evacuation">Evacuation</option>
              <option value="medical">Medical</option>
              <option value="chemical_spill">Chemical Spill</option>
              <option value="power_outage">Power Outage</option>
              <option value="security_threat">Security Threat</option>
              <option value="weather">Weather</option>
              <option value="other">Other</option>
            </select>
          </div>

          {/* Status Filter */}
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-danger-500 focus:border-transparent appearance-none"
            >
              <option value="all">All Statuses</option>
              <option value="active">Active</option>
              <option value="resolved">Resolved</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>

          {/* Severity Filter */}
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <select
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-danger-500 focus:border-transparent appearance-none"
            >
              <option value="all">All Severities</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="critical">Critical</option>
            </select>
          </div>
        </div>

        {/* Results Summary */}
        <div className="mt-4 flex items-center justify-between text-sm">
          <p className="text-gray-600">
            Showing <span className="font-semibold text-gray-900">{filteredIncidents.length}</span> of{' '}
            <span className="font-semibold text-gray-900">{incidents.length}</span> incidents
          </p>
          {(searchQuery || typeFilter !== 'all' || statusFilter !== 'all' || severityFilter !== 'all') && (
            <button
              onClick={() => {
                setSearchQuery('');
                setTypeFilter('all');
                setStatusFilter('all');
                setSeverityFilter('all');
              }}
              className="text-danger-600 hover:text-danger-700 font-medium"
            >
              Clear filters
            </button>
          )}
        </div>
      </div>

      {/* Incidents List */}
      <div className="space-y-4">
        {filteredIncidents.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
            <AlertTriangle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-600 font-medium">No incidents found</p>
            <p className="text-gray-500 text-sm mt-1">
              {searchQuery || typeFilter !== 'all' || statusFilter !== 'all' || severityFilter !== 'all'
                ? 'Try adjusting your filters'
                : 'Create a new incident to get started'}
            </p>
          </div>
        ) : (
          filteredIncidents.map((incident) => {
            const TypeIcon = incidentTypeIcons[incident.type] || AlertCircle;
            return (
              <div
                key={incident.id}
                className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between">
                  {/* Left Side - Incident Info */}
                  <div className="flex-1">
                    <div className="flex items-start gap-4">
                      <div
                        className={`w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0 ${
                          incident.status === 'active'
                            ? 'bg-danger-100'
                            : 'bg-gray-100'
                        }`}
                      >
                        <TypeIcon
                          className={`w-6 h-6 ${
                            incident.status === 'active'
                              ? 'text-danger-600'
                              : 'text-gray-500'
                          }`}
                        />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="text-lg font-semibold text-gray-900">{incident.title}</h3>
                          {incident.is_drill && (
                            <span className="px-2 py-0.5 bg-blue-100 text-blue-800 text-xs font-medium rounded">
                              DRILL
                            </span>
                          )}
                          {incident.requires_response ? (
                            <span className="px-2 py-0.5 bg-orange-100 text-orange-800 text-xs font-medium rounded">
                              ACTIONABLE
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 bg-gray-100 text-gray-600 text-xs font-medium rounded">
                              INFORMATIVE
                            </span>
                          )}
                        </div>
                        <p className="text-gray-600 text-sm mb-3">{incident.description}</p>

                        <div className="flex flex-wrap items-center gap-3 text-sm">
                          <span
                            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border ${
                              severityColors[incident.severity as keyof typeof severityColors]
                            }`}
                          >
                            {incident.severity.toUpperCase()}
                          </span>
                          <span className="text-gray-600 flex items-center gap-1">
                            <TypeIcon className="w-4 h-4" />
                            {formatType(incident.type)}
                          </span>
                          {incident.address && (
                            <span className="text-gray-600 flex items-center gap-1">
                              <MapPin className="w-4 h-4" />
                              {incident.address}
                            </span>
                          )}
                          {incident.department && (
                            <span className="text-gray-600 flex items-center gap-1">
                              <Building2 className="w-4 h-4" />
                              {incident.department}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right Side - Status & Actions */}
                  <div className="flex flex-col items-end gap-3 ml-4">
                    <span
                      className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${
                        statusColors[incident.status as keyof typeof statusColors]
                      }`}
                    >
                      {incident.status === 'active' && <Activity className="w-3 h-3 mr-1" />}
                      {incident.status === 'resolved' && <CheckCircle className="w-3 h-3 mr-1" />}
                      {incident.status === 'cancelled' && <XCircle className="w-3 h-3 mr-1" />}
                      {incident.status.charAt(0).toUpperCase() + incident.status.slice(1)}
                    </span>

                    <div className="text-xs text-gray-500 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {getRelativeTime(incident.created_at)}
                    </div>

                    {incident.status === 'active' && (
                      <button
                        onClick={() => handleResolveIncident(incident.id)}
                        className="px-3 py-1.5 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-xs font-medium"
                      >
                        Resolve
                      </button>
                    )}
                  </div>
                </div>

                {/* Resolution Info */}
                {incident.resolved_at && (
                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <p className="text-xs text-gray-500">
                      Resolved {formatDate(incident.resolved_at)}
                      {incident.resolution_notes && `: ${incident.resolution_notes}`}
                    </p>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Create Incident Modal */}
      {showCreateModal &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-black bg-opacity-50 p-4"
            onClick={() => setShowCreateModal(false)}
          >
            <div
              className="relative w-full max-w-2xl max-h-[90vh] overflow-auto rounded-xl bg-white shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
                <h2 className="text-2xl font-bold text-gray-900">Create New Incident</h2>
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>

              <form onSubmit={handleCreateIncident} className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-danger-500 focus:border-transparent"
                    placeholder="Fire Drill - Building A"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description *
                  </label>
                  <textarea
                    required
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={3}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-danger-500 focus:border-transparent"
                    placeholder="Describe the incident or drill..."
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Type *
                    </label>
                    <select
                      value={formData.type}
                      onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-danger-500 focus:border-transparent"
                    >
                      <option value="fire">Fire</option>
                      <option value="earthquake">Earthquake</option>
                      <option value="flood">Flood</option>
                      <option value="active_shooter">Active Shooter</option>
                      <option value="evacuation">Evacuation</option>
                      <option value="medical">Medical</option>
                      <option value="chemical_spill">Chemical Spill</option>
                      <option value="power_outage">Power Outage</option>
                      <option value="security_threat">Security Threat</option>
                      <option value="weather">Weather</option>
                      <option value="other">Other</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Severity *
                    </label>
                    <select
                      value={formData.severity}
                      onChange={(e) => setFormData({ ...formData, severity: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-danger-500 focus:border-transparent"
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                      <option value="critical">Critical</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={formData.is_drill}
                      onChange={(e) => setFormData({ ...formData, is_drill: e.target.checked })}
                      className="w-4 h-4 text-danger-600 border-gray-300 rounded focus:ring-danger-500"
                    />
                    <span className="text-sm font-medium text-gray-700">This is a drill</span>
                  </label>

                  <div className="border-t border-gray-200 pt-3">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Incident Type
                    </label>
                    <div className="space-y-2">
                      <label className="flex items-start gap-2 cursor-pointer">
                        <input
                          type="radio"
                          checked={formData.requires_response}
                          onChange={() => setFormData({ ...formData, requires_response: true })}
                          className="mt-0.5 w-4 h-4 text-danger-600 border-gray-300 focus:ring-danger-500"
                        />
                        <div>
                          <span className="text-sm font-medium text-gray-700">Actionable</span>
                          <p className="text-xs text-gray-500">
                            Users will be required to respond with their safety status
                          </p>
                        </div>
                      </label>
                      <label className="flex items-start gap-2 cursor-pointer">
                        <input
                          type="radio"
                          checked={!formData.requires_response}
                          onChange={() => setFormData({ ...formData, requires_response: false })}
                          className="mt-0.5 w-4 h-4 text-danger-600 border-gray-300 focus:ring-danger-500"
                        />
                        <div>
                          <span className="text-sm font-medium text-gray-700">Informative</span>
                          <p className="text-xs text-gray-500">
                            Users will receive information without requiring a response
                          </p>
                        </div>
                      </label>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Address
                  </label>
                  <input
                    type="text"
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-danger-500 focus:border-transparent"
                    placeholder="Building A, Floor 3"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Department
                  </label>
                  <input
                    type="text"
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-danger-500 focus:border-transparent"
                    placeholder="Engineering, Marketing, etc."
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
                    className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 px-4 py-2 bg-danger-600 text-white rounded-lg hover:bg-danger-700 transition-colors"
                  >
                    Create Incident
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
