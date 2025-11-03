export type EmergencyCardType = 'contact' | 'info';

export interface BaseEmergencyCard {
  id: string;
  type: EmergencyCardType;
  title: string;
  description?: string;
  is_active: boolean; // manual toggle
  // Legacy absolute window
  visible_from?: string | null; // ISO datetime (inclusive)
  visible_to?: string | null;   // ISO datetime (inclusive)
  // Preferred weekly schedule
  schedule_mode?: 'always' | 'weekly';
  active_days?: number[] | null; // 0-6 Sun..Sat
  start_time?: string | null; // HH:mm (local)
  end_time?: string | null;   // HH:mm (local)
}

export interface ContactCard extends BaseEmergencyCard {
  type: 'contact';
  phone?: string;
  email?: string;
  whatsapp?: string; // E.164 or plain, frontend will format
}

export interface InfoCard extends BaseEmergencyCard {
  type: 'info';
  content?: string; // long text / instructions
  links?: { label: string; url: string }[];
  attachments?: { label: string; url: string }[]; // URLs to docs/files
}

export type EmergencyCard = ContactCard | InfoCard;
