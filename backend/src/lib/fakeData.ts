/**
 * Fake Data for Local Development
 * Simulates database with in-memory data
 */

export interface FakeUser {
  id: string;
  email: string;
  name: string;
  role: 'super_admin' | 'Guard_officer' | 'department_head' | 'user';
  phone?: string;
  department?: string;
  location?: {
    latitude: number;
    longitude: number;
  };
}

export interface FakeIncident {
  id: string;
  type: 'drill' | 'real';
  category: 'fire' | 'earthquake' | 'flood' | 'medical' | 'security' | 'other';
  title: string;
  description: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  status: 'active' | 'resolved' | 'cancelled';
  createdAt: Date;
  createdBy: string;
  resolvedAt?: Date;
  affectedUsers: number;
  safeUsers: number;
  notSafeUsers: number;
  noResponseUsers: number;
}

export interface FakeUserResponse {
  id: string;
  incidentId: string;
  userId: string;
  status: 'safe' | 'not_safe' | 'need_help';
  location?: {
    latitude: number;
    longitude: number;
  };
  notes?: string;
  timestamp: Date;
}

// Fake Users
export const FAKE_USERS: FakeUser[] = [
  {
    id: 'admin-1',
    email: 'admin@Guard.local',
    name: 'Administrator',
    role: 'super_admin',
    phone: '+1-555-0100',
    department: 'Guard Department',
  },
  {
    id: 'officer-1',
    email: 'officer@Guard.local',
    name: 'Guard Officer',
    role: 'Guard_officer',
    phone: '+1-555-0101',
    department: 'Guard Department',
  },
  {
    id: 'head-1',
    email: 'head@Guard.local',
    name: 'Department Head',
    role: 'department_head',
    phone: '+1-555-0102',
    department: 'Engineering',
  },
  {
    id: 'user-1',
    email: 'john@Guard.local',
    name: 'John Doe',
    role: 'user',
    phone: '+1-555-0200',
    department: 'Engineering',
  },
  {
    id: 'user-2',
    email: 'jane@Guard.local',
    name: 'Jane Smith',
    role: 'user',
    phone: '+1-555-0201',
    department: 'Marketing',
  },
  {
    id: 'user-3',
    email: 'bob@Guard.local',
    name: 'Bob Johnson',
    role: 'user',
    phone: '+1-555-0202',
    department: 'Engineering',
  },
  {
    id: 'user-4',
    email: 'alice@Guard.local',
    name: 'Alice Williams',
    role: 'user',
    phone: '+1-555-0203',
    department: 'HR',
  },
  {
    id: 'user-5',
    email: 'charlie@Guard.local',
    name: 'Charlie Brown',
    role: 'user',
    phone: '+1-555-0204',
    department: 'Operations',
  },
];

// Fake Incidents
export const FAKE_INCIDENTS: FakeIncident[] = [
  {
    id: 'incident-1',
    type: 'drill',
    category: 'fire',
    title: 'Fire Drill - Building A',
    description: 'Scheduled fire evacuation drill for Building A. Please proceed to assembly point Alpha.',
    severity: 'medium',
    status: 'active',
    createdAt: new Date(Date.now() - 30 * 60 * 1000), // 30 min ago
    createdBy: 'admin-1',
    affectedUsers: 50,
    safeUsers: 35,
    notSafeUsers: 2,
    noResponseUsers: 13,
  },
  {
    id: 'incident-2',
    type: 'real',
    category: 'earthquake',
    title: 'Earthquake Alert',
    description: 'Magnitude 4.2 earthquake detected. Take cover under desks and away from windows.',
    severity: 'high',
    status: 'resolved',
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
    createdBy: 'officer-1',
    resolvedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000 + 45 * 60 * 1000),
    affectedUsers: 150,
    safeUsers: 148,
    notSafeUsers: 0,
    noResponseUsers: 2,
  },
  {
    id: 'incident-3',
    type: 'drill',
    category: 'medical',
    title: 'Medical Emergency Drill',
    description: 'Medical response team practice. Simulated cardiac arrest on Floor 3.',
    severity: 'low',
    status: 'resolved',
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), // 5 days ago
    createdBy: 'officer-1',
    resolvedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000 + 60 * 60 * 1000),
    affectedUsers: 20,
    safeUsers: 20,
    notSafeUsers: 0,
    noResponseUsers: 0,
  },
];

// Fake User Responses
export const FAKE_RESPONSES: FakeUserResponse[] = [
  {
    id: 'response-1',
    incidentId: 'incident-1',
    userId: 'user-1',
    status: 'safe',
    location: { latitude: 40.7128, longitude: -74.006 },
    timestamp: new Date(Date.now() - 25 * 60 * 1000),
  },
  {
    id: 'response-2',
    incidentId: 'incident-1',
    userId: 'user-2',
    status: 'safe',
    location: { latitude: 40.7128, longitude: -74.006 },
    timestamp: new Date(Date.now() - 20 * 60 * 1000),
  },
  {
    id: 'response-3',
    incidentId: 'incident-1',
    userId: 'user-3',
    status: 'not_safe',
    notes: 'Stuck in elevator',
    timestamp: new Date(Date.now() - 15 * 60 * 1000),
  },
];

// Helper functions to simulate database operations
class FakeDB {
  private users = [...FAKE_USERS];
  private incidents = [...FAKE_INCIDENTS];
  private responses = [...FAKE_RESPONSES];

  // Users
  findUserById(id: string): FakeUser | undefined {
    return this.users.find((u) => u.id === id);
  }

  findUserByEmail(email: string): FakeUser | undefined {
    return this.users.find((u) => u.email === email);
  }

  getAllUsers(): FakeUser[] {
    return [...this.users];
  }

  // Incidents
  findIncidentById(id: string): FakeIncident | undefined {
    return this.incidents.find((i) => i.id === id);
  }

  getAllIncidents(): FakeIncident[] {
    return [...this.incidents].sort(
      (a, b) => b.createdAt.getTime() - a.createdAt.getTime(),
    );
  }

  getActiveIncidents(): FakeIncident[] {
    return this.incidents.filter((i) => i.status === 'active');
  }

  createIncident(incident: Omit<FakeIncident, 'id'>): FakeIncident {
    const newIncident: FakeIncident = {
      ...incident,
      id: `incident-${Date.now()}`,
    };
    this.incidents.push(newIncident);
    return newIncident;
  }

  updateIncident(id: string, updates: Partial<FakeIncident>): FakeIncident | null {
    const index = this.incidents.findIndex((i) => i.id === id);
    if (index === -1) return null;

    this.incidents[index] = { ...this.incidents[index], ...updates };
    return this.incidents[index];
  }

  // Responses
  getIncidentResponses(incidentId: string): FakeUserResponse[] {
    return this.responses.filter((r) => r.incidentId === incidentId);
  }

  getUserResponse(incidentId: string, userId: string): FakeUserResponse | undefined {
    return this.responses.find((r) => r.incidentId === incidentId && r.userId === userId);
  }

  createOrUpdateResponse(
    incidentId: string,
    userId: string,
    data: Partial<FakeUserResponse>,
  ): FakeUserResponse {
    const existing = this.getUserResponse(incidentId, userId);

    if (existing) {
      // Update existing response
      const index = this.responses.indexOf(existing);
      this.responses[index] = { ...existing, ...data, timestamp: new Date() };
      return this.responses[index];
    } else {
      // Create new response
      const newResponse: FakeUserResponse = {
        id: `response-${Date.now()}`,
        incidentId,
        userId,
        status: 'safe',
        ...data,
        timestamp: new Date(),
      };
      this.responses.push(newResponse);
      return newResponse;
    }
  }

  // Stats
  getIncidentStats(incidentId: string) {
    const responses = this.getIncidentResponses(incidentId);
    const safe = responses.filter((r) => r.status === 'safe').length;
    const notSafe = responses.filter((r) => r.status === 'not_safe').length;
    const needHelp = responses.filter((r) => r.status === 'need_help').length;
    const noResponse = this.users.length - responses.length;

    return { safe, notSafe, needHelp, noResponse, total: this.users.length };
  }
}

// Export singleton instance
export const fakeDB = new FakeDB();
