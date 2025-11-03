import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { usersApi } from '../../lib/api';
import {
  Users,
  Search,
  Filter,
  CheckCircle,
  AlertTriangle,
  XCircle,
  Clock,
  MapPin,
  GraduationCap,
  Briefcase,
  X,
} from 'lucide-react';

interface User {
  id: string;
  email: string;
  name: string;
  phone?: string;
  role: string;
  emergency_status?: 'safe' | 'need_assistance' | 'not_safe' | null;
  department?: string;
  position?: string;
  latitude?: number;
  longitude?: number;
  last_location_update?: string;
  last_login?: string;
  created_at: string;
}

const roleColors = {
  staff: 'bg-blue-100 text-blue-800 border-blue-300',
  student: 'bg-purple-100 text-purple-800 border-purple-300',
};

const statusColors = {
  safe: 'bg-green-100 text-green-800 border-green-300',
  need_assistance: 'bg-yellow-100 text-yellow-800 border-yellow-300',
  not_safe: 'bg-red-100 text-red-800 border-red-300',
};

const statusIcons = {
  safe: CheckCircle,
  need_assistance: AlertTriangle,
  not_safe: XCircle,
};

const roleIcons = {
  staff: Briefcase,
  student: GraduationCap,
};

export default function UserManager() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [locationFilter, setLocationFilter] = useState<'all' | 'with_location'>('all');
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await usersApi.getAll();
      setUsers(response.data);
      setError('');
    } catch (err) {
      console.error('Error fetching users:', err);
      setError('Failed to load users. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const resetFilters = () => {
    setSearchQuery('');
    setRoleFilter('all');
    setStatusFilter('all');
    setLocationFilter('all');
  };

  const toggleStatusFilterValue = (value: string) => {
    setStatusFilter((prev) => (prev === value ? 'all' : value));
  };

  const toggleLocationFilterValue = () => {
    setLocationFilter((prev) => (prev === 'with_location' ? 'all' : 'with_location'));
  };

  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      searchQuery === '' ||
      user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (user.department && user.department.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesRole = roleFilter === 'all' || user.role === roleFilter;
    const matchesStatus = statusFilter === 'all' || user.emergency_status === statusFilter;
    const hasLocation = typeof user.latitude === 'number' && typeof user.longitude === 'number';
    const matchesLocation = locationFilter === 'all' || (locationFilter === 'with_location' && hasLocation);

    return matchesSearch && matchesRole && matchesStatus && matchesLocation;
  });

  const statsCards = [
    {
      key: 'total',
      label: 'Total Users',
      value: users.length,
      border: 'border-gray-200',
      textClass: 'text-gray-900',
      active:
        searchQuery === '' &&
        roleFilter === 'all' &&
        statusFilter === 'all' &&
        locationFilter === 'all',
      onClick: resetFilters,
    },
    {
      key: 'safe',
      label: 'Safe',
      value: users.filter((user) => user.emergency_status === 'safe').length,
      border: 'border-green-200',
      textClass: 'text-green-600',
      active: statusFilter === 'safe',
      onClick: () => toggleStatusFilterValue('safe'),
    },
    {
      key: 'assistance',
      label: 'Need Assistance',
      value: users.filter((user) => user.emergency_status === 'need_assistance').length,
      border: 'border-yellow-200',
      textClass: 'text-yellow-600',
      active: statusFilter === 'need_assistance',
      onClick: () => toggleStatusFilterValue('need_assistance'),
    },
    {
      key: 'not_safe',
      label: 'Not Safe',
      value: users.filter((user) => user.emergency_status === 'not_safe').length,
      border: 'border-red-200',
      textClass: 'text-red-600',
      active: statusFilter === 'not_safe',
      onClick: () => toggleStatusFilterValue('not_safe'),
    },
    {
      key: 'location',
      label: 'With Location',
      value: users.filter(
        (user) => typeof user.latitude === 'number' && typeof user.longitude === 'number',
      ).length,
      border: 'border-blue-200',
      textClass: 'text-blue-600',
      active: locationFilter === 'with_location',
      onClick: toggleLocationFilterValue,
    },
  ];

  const selectedUserHasLocation =
    selectedUser !== null &&
    typeof selectedUser.latitude === 'number' &&
    typeof selectedUser.longitude === 'number';

  const SelectedUserStatusIcon =
    selectedUser && selectedUser.emergency_status
      ? statusIcons[selectedUser.emergency_status as keyof typeof statusIcons]
      : Clock;

  const selectedUserStatusClasses =
    selectedUser && selectedUser.emergency_status
      ? statusColors[selectedUser.emergency_status as keyof typeof statusColors]
      : 'bg-gray-100 text-gray-600 border-gray-200';

  const formatRole = (role: string) => {
    return role.charAt(0).toUpperCase() + role.slice(1);
  };

  const formatStatus = (status: string | undefined | null) => {
    if (!status) return 'No Response';
    return status
      .split('_')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  const getRelativeTime = (dateString: string | undefined | null) => {
    if (!dateString) return 'Never';
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${diffDays}d ago`;
  };

  const formatDateTime = (dateString: string | undefined | null) => {
    if (!dateString) return 'Not available';
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-center h-64">
          <div className="flex flex-col items-center gap-4">
            <div className="w-12 h-12 border-4 border-danger-600 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-gray-600">Loading users...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
          <Users className="w-8 h-8 text-danger-600" />
          User Manager
        </h1>
        <p className="text-gray-600 mt-2">View user status and location information</p>
      </div>

      {/* Error Message */}
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-3">
          <XCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
          <div className="flex-1">
            <p className="text-red-800 font-medium">Error</p>
            <p className="text-red-600 text-sm">{error}</p>
          </div>
          <button
            onClick={fetchUsers}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm"
          >
            Retry
          </button>
        </div>
      )}

      {/* Stats Footer */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
        {statsCards.map((stat) => (
          <button
            key={stat.key}
            type="button"
            onClick={stat.onClick}
            className={`bg-white rounded-lg shadow-sm border ${stat.border} p-4 text-left transition-all focus:outline-none focus:ring-2 focus:ring-danger-500 focus:ring-offset-2 ${
              stat.active ? 'ring-2 ring-danger-500 ring-offset-2' : 'hover:shadow-md'
            }`}
          >
            <p className="text-sm text-gray-600">{stat.label}</p>
            <p className={`text-2xl font-bold mt-1 ${stat.textClass}`}>{stat.value}</p>
          </button>
        ))}
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name, email, or department..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-danger-500 focus:border-transparent"
            />
          </div>

          {/* Role Filter */}
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-danger-500 focus:border-transparent appearance-none"
            >
              <option value="all">All Roles</option>
              <option value="staff">Staff</option>
              <option value="student">Student</option>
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
              <option value="safe">Safe</option>
              <option value="need_assistance">Need Assistance</option>
              <option value="not_safe">Not Safe</option>
            </select>
          </div>
        </div>

        {/* Results Summary */}
        <div className="mt-4 flex items-center justify-between text-sm">
          <p className="text-gray-600">
            Showing <span className="font-semibold text-gray-900">{filteredUsers.length}</span> of{' '}
            <span className="font-semibold text-gray-900">{users.length}</span> users
          </p>
          {(searchQuery || roleFilter !== 'all' || statusFilter !== 'all' || locationFilter !== 'all') && (
            <button onClick={resetFilters} className="text-danger-600 hover:text-danger-700 font-medium">
              Clear filters
            </button>
          )}
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        {filteredUsers.length === 0 ? (
          <div className="p-12 text-center">
            <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-600 font-medium">No users found</p>
            <p className="text-gray-500 text-sm mt-1">
              {searchQuery || roleFilter !== 'all' || statusFilter !== 'all' || locationFilter !== 'all'
                ? 'Try adjusting your filters'
                : 'Users will appear here once they are created'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    User
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Role
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Last Domain
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Last Location
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredUsers.map((user) => {
                  const RoleIcon = roleIcons[user.role as keyof typeof roleIcons] || Users;
                  const StatusIcon = user.emergency_status
                    ? statusIcons[user.emergency_status as keyof typeof statusIcons]
                    : Clock;

                  return (
                    <tr
                      key={user.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => setSelectedUser(user)}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter' || event.key === ' ') {
                          event.preventDefault();
                          setSelectedUser(user);
                        }
                      }}
                      className="hover:bg-gray-50 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-danger-500 focus-visible:ring-offset-2"
                    >
                      {/* User Info */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-danger-400 to-danger-600 flex items-center justify-center text-white font-semibold">
                            {user.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">{user.name}</p>
                            <p className="text-sm text-gray-500">{user.email}</p>
                          </div>
                        </div>
                      </td>

                      {/* Role */}
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border ${
                            roleColors[user.role as keyof typeof roleColors] || roleColors.student
                          }`}
                        >
                          <RoleIcon className="w-3.5 h-3.5" />
                          {formatRole(user.role)}
                        </span>
                      </td>

                      {/* Last Domain / Login */}
                      <td className="px-6 py-4">
                        <div className="flex flex-col gap-1">
                          <p className="text-sm text-gray-700">
                            {user.department || 'Not specified'}
                          </p>
                          <p className="text-xs text-gray-500 flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {getRelativeTime(user.last_login)}
                          </p>
                        </div>
                      </td>

                      {/* Last Location */}
                      <td className="px-6 py-4">
                        {typeof user.latitude === 'number' && typeof user.longitude === 'number' ? (
                          <div className="flex flex-col gap-1">
                            <p className="text-sm text-gray-700 flex items-center gap-1">
                              <MapPin className="w-3 h-3 text-green-500" />
                              {user.latitude.toFixed(4)}, {user.longitude.toFixed(4)}
                            </p>
                            <p className="text-xs text-gray-500 flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {getRelativeTime(user.last_location_update)}
                            </p>
                          </div>
                        ) : (
                          <span className="text-sm text-gray-400">No location shared</span>
                        )}
                      </td>

                      {/* Status */}
                      <td className="px-6 py-4">
                        {user.emergency_status ? (
                          <span
                            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border ${
                              statusColors[user.emergency_status as keyof typeof statusColors]
                            }`}
                          >
                            <StatusIcon className="w-3.5 h-3.5" />
                            {formatStatus(user.emergency_status)}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border bg-gray-100 text-gray-600 border-gray-300">
                            <Clock className="w-3.5 h-3.5" />
                            No Response
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedUser &&
        createPortal(
          <div
            className="fixed inset-0 z-[9998] flex items-center justify-center bg-black bg-opacity-50 p-4"
            onClick={() => setSelectedUser(null)}
          >
            <div
              className="relative w-full max-w-2xl max-h-[90vh] overflow-auto rounded-xl bg-white shadow-2xl"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">{selectedUser.name}</h2>
                  <p className="text-sm text-gray-500 mt-1">{selectedUser.email}</p>
                </div>
                <button
                  onClick={() => setSelectedUser(null)}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>

              <div className="p-6 space-y-6">
                <div className="flex flex-wrap items-center gap-3">
                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border ${selectedUserStatusClasses}`}
                  >
                    <SelectedUserStatusIcon className="w-3.5 h-3.5" />
                    {selectedUser.emergency_status
                      ? formatStatus(selectedUser.emergency_status)
                      : 'No Response'}
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border bg-gray-100 text-gray-700 border-gray-200">
                    <Briefcase className="w-3.5 h-3.5" />
                    {formatRole(selectedUser.role)}
                  </span>
                  {selectedUser.department && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border bg-blue-100 text-blue-800 border-blue-200">
                      <GraduationCap className="w-3.5 h-3.5" />
                      {selectedUser.department}
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm text-gray-700">
                  <div className="space-y-3">
                    <div>
                      <p className="font-semibold text-gray-900">Contact</p>
                      <p>{selectedUser.email}</p>
                      {selectedUser.phone && <p>{selectedUser.phone}</p>}
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">Joined</p>
                      <p>{formatDateTime(selectedUser.created_at)}</p>
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">Last login</p>
                      <p>{formatDateTime(selectedUser.last_login)}</p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <p className="font-semibold text-gray-900">Status</p>
                      <p>{selectedUser.emergency_status ? formatStatus(selectedUser.emergency_status) : 'No response recorded'}</p>
                      <p className="text-xs text-gray-500 mt-1">
                        Updated {getRelativeTime(selectedUser.last_login)}
                      </p>
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">Location</p>
                      {selectedUserHasLocation ? (
                        <>
                          <p>
                            {selectedUser.latitude!.toFixed(4)}, {selectedUser.longitude!.toFixed(4)}
                          </p>
                          <p className="text-xs text-gray-500 mt-1">
                            Last shared {getRelativeTime(selectedUser.last_location_update)}
                          </p>
                        </>
                      ) : (
                        <p>No location shared</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}

    </div>
  );
}
