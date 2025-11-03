export type MockIncidentStatus = 'active' | 'resolved' | 'cancelled';
export type MockIncidentSeverity = 'low' | 'medium' | 'critical';

export interface MockIncident {
  id: string;
  title: string;
  description: string;
  type:
    | 'fire'
    | 'earthquake'
    | 'flood'
    | 'active_shooter'
    | 'evacuation'
    | 'medical'
    | 'chemical_spill'
    | 'power_outage'
    | 'security_threat'
    | 'weather'
    | 'other';
  is_drill: boolean;
  requires_response: boolean;
  status: MockIncidentStatus;
  severity: MockIncidentSeverity;
  latitude?: number;
  longitude?: number;
  address?: string;
  department?: string;
  created_at: string;
  resolved_at?: string;
  resolution_notes?: string;
}

export interface MockUser {
  id: string;
  email: string;
  name: string;
  phone?: string;
  role: 'super_admin' | 'Guard_officer' | 'department_head' | 'user';
  department?: string;
  position?: string;
  emergency_status?: 'safe' | 'need_assistance' | 'not_safe' | null;
  last_login?: string;
  created_at: string;
}

export const mockIncidents: MockIncident[] = [
  {
    id: 'incident-1',
    title: 'Fire Drill - Engineering Building',
    description:
      'Scheduled evacuation drill for the Engineering building. Please proceed to assembly point Alpha.',
    type: 'fire',
    is_drill: true,
    requires_response: true,
    status: 'active',
    severity: 'medium',
    department: 'Engineering',
    address: '123 Campus Way',
    created_at: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
  },
  {
    id: 'incident-2',
    title: 'Power Outage - North Campus',
    description:
      'Unexpected power outage affecting the north campus. Facilities is investigating the root cause.',
    type: 'power_outage',
    is_drill: false,
    requires_response: false,
    status: 'resolved',
    severity: 'low',
    department: 'Facilities',
    created_at: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
    resolved_at: new Date(Date.now() - 11 * 60 * 60 * 1000).toISOString(),
    resolution_notes: 'Utility power restored and systems verified online.',
  },
  {
    id: 'incident-3',
    title: 'Medical Emergency - Student Center',
    description: 'Medical team responding to reported injury on the 2nd floor of the student center.',
    type: 'medical',
    is_drill: false,
    requires_response: true,
    status: 'active',
    severity: 'critical',
    department: 'Health Services',
    created_at: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
  },
];

export const mockUsers: MockUser[] = [
  {
    id: 'admin-1',
    email: 'admin@Guard.local',
    name: 'Alex Morgan',
    role: 'super_admin',
    phone: '+1-555-0100',
    department: 'Safety Office',
    emergency_status: 'safe',
    created_at: new Date(Date.now() - 365 * 24 * 60 * 60 * 1000).toISOString(),
    last_login: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'officer-1',
    email: 'officer@Guard.local',
    name: 'Taylor Lee',
    role: 'Guard_officer',
    phone: '+1-555-0101',
    department: 'Security Operations',
    emergency_status: 'need_assistance',
    created_at: new Date(Date.now() - 200 * 24 * 60 * 60 * 1000).toISOString(),
    last_login: new Date(Date.now() - 20 * 60 * 1000).toISOString(),
  },
  {
    id: 'dept-1',
    email: 'depthead@Guard.local',
    name: 'Morgan Patel',
    role: 'department_head',
    department: 'Engineering',
    phone: '+1-555-0102',
    emergency_status: 'safe',
    created_at: new Date(Date.now() - 150 * 24 * 60 * 60 * 1000).toISOString(),
    last_login: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'user-1',
    email: 'jane@Guard.local',
    name: 'Jane Smith',
    role: 'user',
    department: 'Engineering',
    position: 'Student',
    emergency_status: 'safe',
    created_at: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString(),
    last_login: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
  },
  {
    id: 'user-2',
    email: 'chris@Guard.local',
    name: 'Chris Johnson',
    role: 'user',
    department: 'Facilities',
    position: 'Supervisor',
    emergency_status: 'not_safe',
    created_at: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
    last_login: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
  },
  {
    id: 'user-3',
    email: 'sam@Guard.local',
    name: 'Sam Rivers',
    role: 'user',
    department: 'Health Services',
    position: 'Nurse',
    emergency_status: 'need_assistance',
    created_at: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(),
    last_login: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
  },
];
