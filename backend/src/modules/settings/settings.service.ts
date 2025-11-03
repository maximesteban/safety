import { Injectable } from '@nestjs/common';
import { EmergencyInfoDto } from './dto/emergency-info.dto';
import { EmergencyCard } from './types/emergency-card';
import { randomUUID } from 'crypto';

@Injectable()
export class SettingsService {
  // In-memory settings store (replace with DB in production)
  private emergencyInfo = {
    heading: 'Emergency Contacts',
    subheading: 'Quick access to emergency services',
    email: 'security@campus.edu',
    instructions: 'If you are in immediate danger, call local emergency services. For campus-related incidents, contact Campus Security and follow official instructions.',
  };

  private cards: EmergencyCard[] = [
    {
      id: randomUUID(),
      type: 'contact',
      title: 'Campus Security',
      description: '24/7 emergency line',
      is_active: true,
      visible_from: null,
      visible_to: null,
      schedule_mode: 'always',
      active_days: null,
      start_time: null,
      end_time: null,
      phone: '+1 (555) 123-4567',
      email: 'security@campus.edu',
      whatsapp: '+15551234567',
    },
    {
      id: randomUUID(),
      type: 'info',
      title: 'Emergency Instructions',
      description: 'General guidance',
      is_active: true,
      visible_from: null,
      visible_to: null,
      schedule_mode: 'always',
      active_days: null,
      start_time: null,
      end_time: null,
      content:
        'If you are in immediate danger, call local emergency services. For campus-related incidents, contact Campus Security and follow official instructions.',
      links: [{ label: 'Safety Site', url: 'https://example.com/safety' }],
      attachments: [],
    },
  ];

  getEmergencyInfo() {
    return this.emergencyInfo;
  }

  updateEmergencyInfo(dto: EmergencyInfoDto) {
    this.emergencyInfo = { ...this.emergencyInfo, ...dto };
    return this.emergencyInfo;
  }

  // Cards
  listCards(filterVisibleOnly = false) {
    if (!filterVisibleOnly) return this.cards;
    const now = new Date();
    const nowMinutes = now.getHours() * 60 + now.getMinutes();
    const day = now.getDay();
    const toMinutes = (hhmm?: string | null) => {
      if (!hhmm) return null;
      const [h, m] = hhmm.split(':').map((x) => parseInt(x, 10));
      if (isNaN(h) || isNaN(m)) return null;
      return h * 60 + m;
    };
    return this.cards.filter((c) => {
      if (!c.is_active) return false;
      const fromVal = c.visible_from || null;
      const toVal = c.visible_to || null;
      const fromOk = !fromVal || new Date(fromVal) <= now;
      const toOk = !toVal || new Date(toVal) >= now;

      const mode = c.schedule_mode || 'always';
      if (mode === 'weekly') {
        const days = Array.isArray(c.active_days) ? c.active_days : [];
        if (days.length > 0 && !days.includes(day)) return false;
        const start = toMinutes(c.start_time);
        const end = toMinutes(c.end_time);
        if (start != null && end != null) {
          const within = start <= end
            ? nowMinutes >= start && nowMinutes <= end
            : nowMinutes >= start || nowMinutes <= end;
          if (!within) return false;
        }
      }

      return fromOk && toOk;
    });
  }

  getCard(id: string) {
    return this.cards.find((c) => c.id === id) || null;
  }

  createCard(data: Partial<EmergencyCard>) {
    const card: EmergencyCard = {
      id: randomUUID(),
      type: (data as any).type || 'contact',
      title: data.title || 'Untitled',
      description: data.description,
      is_active: data.is_active ?? true,
      visible_from: data.visible_from ?? null,
      visible_to: data.visible_to ?? null,
      schedule_mode: (data as any).schedule_mode || 'always',
      active_days: (data as any).active_days ?? null,
      start_time: (data as any).start_time ?? null,
      end_time: (data as any).end_time ?? null,
      // contact
      phone: (data as any).phone,
      email: (data as any).email,
      whatsapp: (data as any).whatsapp,
      // info
      content: (data as any).content,
      links: (data as any).links || [],
      attachments: (data as any).attachments || [],
    } as EmergencyCard;
    this.cards.unshift(card);
    return card;
  }

  updateCard(id: string, data: Partial<EmergencyCard>) {
    const idx = this.cards.findIndex((c) => c.id === id);
    if (idx === -1) return null;
    const current = this.cards[idx];
    const updated = { ...current, ...data, id: current.id } as EmergencyCard;
    this.cards[idx] = updated;
    return updated;
  }

  deleteCard(id: string) {
    const before = this.cards.length;
    this.cards = this.cards.filter((c) => c.id !== id);
    return this.cards.length < before;
  }
}
