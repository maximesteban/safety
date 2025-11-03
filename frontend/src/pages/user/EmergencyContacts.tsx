import { Phone, Mail, MessageCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { settingsApi } from '../../lib/api';

export default function EmergencyContacts() {
  const [cards, setCards] = useState<any[]>([]);

  useEffect(() => {
    (async () => {
      try {
        const cardsRes = await settingsApi.listCards('user');
        setCards(cardsRes.data || []);
      } catch (e) {
        // noop
      }
    })();
  }, []);

  return (
    <div className="p-4">
      <div className="space-y-4">
        {cards.map((card) => (
          <div key={card.id} className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="font-semibold text-gray-900 text-lg">{card.title}</h3>
                {card.description && <p className="text-sm text-gray-600 mt-1">{card.description}</p>}
              </div>
            </div>

            {card.type === 'contact' ? (
              <div className="space-y-3">
                {card.phone && (
                  <a href={`tel:${card.phone}`} className="flex items-center gap-3 p-3 bg-green-50 rounded-lg hover:bg-green-100 transition-colors">
                    <div className="p-2 bg-green-600 rounded-lg">
                      <Phone className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Call</p>
                      <p className="font-medium text-gray-900">{card.phone}</p>
                    </div>
                  </a>
                )}
                {card.email && (
                  <a href={`mailto:${card.email}`} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                    <div className="p-2 bg-gray-600 rounded-lg">
                      <Mail className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Email</p>
                      <p className="font-medium text-gray-900">{card.email}</p>
                    </div>
                  </a>
                )}
                {card.whatsapp && (
                  <a
                    href={`https://wa.me/${card.whatsapp.replace(/\D/g, '')}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-3 p-3 bg-green-50 rounded-lg hover:bg-green-100 transition-colors"
                    title={`Open WhatsApp chat with ${card.whatsapp}`}
                  >
                    <div className="p-2 bg-green-600 rounded-lg">
                      <MessageCircle className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">WhatsApp</p>
                      <p className="font-medium text-gray-900">{card.whatsapp}</p>
                    </div>
                  </a>
                )}
              </div>
            ) : (
              <div className="space-y-3">
                {card.content && <p className="text-gray-800 whitespace-pre-line">{card.content}</p>}
                {Array.isArray(card.links) && card.links.length > 0 && (
                  <div>
                    <p className="text-sm font-medium text-gray-700 mb-1">Links</p>
                    <div className="space-y-1">
                      {card.links.map((ln: any, i: number) => (
                        <a key={i} href={ln.url} target="_blank" rel="noreferrer" className="text-danger-700 hover:underline block">
                          {ln.label || ln.url}
                        </a>
                      ))}
                    </div>
                  </div>
                )}
                {Array.isArray(card.attachments) && card.attachments.length > 0 && (
                  <div>
                    <p className="text-sm font-medium text-gray-700 mb-1">Documents</p>
                    <div className="space-y-1">
                      {card.attachments.map((ln: any, i: number) => (
                        <a key={i} href={ln.url} target="_blank" rel="noreferrer" className="text-gray-700 hover:underline block">
                          {ln.label || ln.url}
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
