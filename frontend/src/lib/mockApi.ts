import {
  mockIncidents as initialIncidents,
  mockUsers as initialUsers,
  MockIncident,
  MockUser,
} from './mockData';

type MockApiResponse<T> = Promise<{ data: T }>;

const NETWORK_DELAY = 200;

const delay = <T>(value: T): Promise<T> =>
  new Promise((resolve) => setTimeout(() => resolve(value), NETWORK_DELAY));

let incidents: MockIncident[] = [...initialIncidents];
let users: MockUser[] = [...initialUsers];

const generateId = (prefix: string) => `${prefix}-${Math.random().toString(36).slice(2, 9)}`;

export const mockIncidentsApi = {
  getAll(): MockApiResponse<MockIncident[]> {
    return delay({ data: [...incidents] });
  },
  getActive(): MockApiResponse<MockIncident[]> {
    return delay({ data: incidents.filter((incident) => incident.status === 'active') });
  },
  getById(id: string): MockApiResponse<MockIncident | undefined> {
    return delay({ data: incidents.find((incident) => incident.id === id) });
  },
  create(data: Partial<MockIncident>): MockApiResponse<MockIncident> {
    const now = new Date().toISOString();
    const newIncident: MockIncident = {
      id: generateId('incident'),
      title: data.title || 'Untitled Incident',
      description: data.description || '',
      type: data.type || 'other',
      severity: data.severity || 'medium',
      status: data.status || 'active',
      is_drill: Boolean(data.is_drill),
      requires_response: data.requires_response ?? true,
      address: data.address,
      department: data.department,
      latitude: data.latitude,
      longitude: data.longitude,
      created_at: now,
    };

    incidents = [newIncident, ...incidents];
    return delay({ data: newIncident });
  },
  update(id: string, updates: Partial<MockIncident>): MockApiResponse<MockIncident | undefined> {
    let updatedIncident: MockIncident | undefined;
    incidents = incidents.map((incident) => {
      if (incident.id !== id) {
        return incident;
      }
      updatedIncident = {
        ...incident,
        ...updates,
      };
      return updatedIncident;
    });

    return delay({ data: updatedIncident });
  },
  resolve(id: string, notes?: string): MockApiResponse<MockIncident | undefined> {
    const now = new Date().toISOString();
    return this.update(id, {
      status: 'resolved',
      resolution_notes: notes,
      resolved_at: now,
    });
  },
  getResponses(): MockApiResponse<any[]> {
    return delay({ data: [] });
  },
  getStats(): MockApiResponse<Record<string, number>> {
    return delay({
      data: {
        total: incidents.length,
        safe: users.filter((user) => user.emergency_status === 'safe').length,
        need_assistance: users.filter((user) => user.emergency_status === 'need_assistance').length,
        not_safe: users.filter((user) => user.emergency_status === 'not_safe').length,
      },
    });
  },
  updateResponse(): MockApiResponse<{ success: boolean }> {
    return delay({ data: { success: true } });
  },
};

export const mockUsersApi = {
  getAll(): MockApiResponse<MockUser[]> {
    return delay({ data: [...users] });
  },
  getById(id: string): MockApiResponse<MockUser | undefined> {
    return delay({ data: users.find((user) => user.id === id) });
  },
  create(data: Partial<MockUser>): MockApiResponse<MockUser> {
    const now = new Date().toISOString();
    const newUser: MockUser = {
      id: generateId('user'),
      name: data.name || 'New User',
      email: data.email || `${generateId('user')}@Guard.local`,
      role: (data.role as MockUser['role']) || 'user',
      phone: data.phone,
      department: data.department,
      position: data.position,
      emergency_status: data.emergency_status ?? null,
      created_at: now,
      last_login: now,
    };

    users = [newUser, ...users];
    return delay({ data: newUser });
  },
  update(id: string, updates: Partial<MockUser>): MockApiResponse<MockUser | undefined> {
    let updatedUser: MockUser | undefined;
    users = users.map((user) => {
      if (user.id !== id) return user;
      updatedUser = {
        ...user,
        ...updates,
      };
      return updatedUser;
    });
    return delay({ data: updatedUser });
  },
  updateLocation(id: string, latitude: number, longitude: number): MockApiResponse<MockUser | undefined> {
    return this.update(id, {
      emergency_status: 'need_assistance',
      position: `Lat: ${latitude.toFixed(4)}, Lng: ${longitude.toFixed(4)}`,
    });
  },
  delete(id: string): MockApiResponse<{ success: boolean }> {
    const before = users.length;
    users = users.filter((user) => user.id !== id);
    return delay({ data: { success: users.length < before } });
  },
};

export const mockAuthApi = {
  getFakeUsers(): MockApiResponse<{ users: Array<Pick<MockUser, 'id' | 'email' | 'name' | 'role'>> }> {
    return delay({
      data: {
        users: users.map((user) => ({
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        })),
      },
    });
  },
  fakeToken(email?: string, userId?: string): MockApiResponse<{ token: string; user: MockUser }> {
    let user = users.find((u) => u.id === userId) || users.find((u) => u.email === email);
    if (!user) {
      user = users[0];
    }
    const token = `mock-token-${user?.id}`;
    return delay({
      data: {
        token,
        user: user!,
      },
    });
  },
};

export const resetMockData = () => {
  incidents = [...initialIncidents];
  users = [...initialUsers];
};
