import { useEffect, useState } from 'react';
import { settingsApi } from '../../lib/api';
import { FileText, Phone, Link as LinkIcon, Trash2, Plus, Calendar, MessageSquare, Edit3 } from 'lucide-react';

const sanitizeCardPayload = (card: any) => {
  const data: Record<string, any> = { ...card };

  const optionalStrings = [
    'description',
    'visible_from',
    'visible_to',
    'start_time',
    'end_time',
    'phone',
    'email',
    'whatsapp',
    'content',
  ];

  optionalStrings.forEach((key) => {
    if (key in data) {
      const value = data[key];
      if (typeof value === 'string') {
        const trimmed = value.trim();
        data[key] = trimmed === '' ? null : trimmed;
      }
      if (data[key] === null) {
        // keep null so DTO treats field as omitted and clears value on update
      }
    }
  });

  if (data.schedule_mode !== 'weekly') {
    delete data.active_days;
    delete data.start_time;
    delete data.end_time;
  } else if (!Array.isArray(data.active_days) || data.active_days.length === 0) {
    delete data.active_days;
  }

  if (Array.isArray(data.links)) {
    const links = data.links
      .map((ln: any) => ({
        label: typeof ln?.label === 'string' ? ln.label.trim() : ln?.label,
        url: typeof ln?.url === 'string' ? ln.url.trim() : ln?.url,
      }))
      .filter((ln: any) => ln.url);
    if (links.length > 0) {
      data.links = links;
    } else {
      delete data.links;
    }
  }

  if (Array.isArray(data.attachments)) {
    const attachments = data.attachments
      .map((att: any) => ({
        label: typeof att?.label === 'string' ? att.label.trim() : att?.label,
        url: typeof att?.url === 'string' ? att.url.trim() : att?.url,
      }))
      .filter((att: any) => att.url);
    if (attachments.length > 0) {
      data.attachments = attachments;
    } else {
      delete data.attachments;
    }
  }

  return data;
};

export default function AdminSettings() {
  const [loading, setLoading] = useState(true);

  // Cards state
  const [cards, setCards] = useState<any[]>([]);
  const [creating, setCreating] = useState(false);
  const [newCard, setNewCard] = useState<any>({
    type: 'contact',
    title: '',
    description: '',
    is_active: true,
    schedule_mode: 'always',
    active_days: [],
    start_time: '',
    end_time: '',
    phone: '',
    email: '',
    whatsapp: '',
    content: '',
    links: [],
    attachments: [],
  });
  const [editing, setEditing] = useState<Record<string, any>>({});
  const [editErrors, setEditErrors] = useState<Record<string, { title?: string; description?: string; phone?: string }>>({});

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const cardsRes = await settingsApi.listCards('admin');
        if (mounted && cardsRes?.data) {
          setCards(cardsRes.data);
        }
      } catch (e) {
        // noop: keep defaults
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const resetNewCard = () => setNewCard({
    type: 'contact', title: '', description: '', is_active: true, visible_from: '', visible_to: '', phone: '', email: '', whatsapp: '', content: '', links: [], attachments: [],
  });

  const createCard = async () => {
    setCreating(true);
    try {
      const payload = sanitizeCardPayload(newCard);
      const res = await settingsApi.createCard(payload);
      if (res?.data?.data) {
        setCards((c) => [res.data.data, ...c]);
        resetNewCard();
      }
    } finally {
      setCreating(false);
    }
  };

  const updateCard = async (id: string, patch: any) => {
    const res = await settingsApi.updateCard(id, patch);
    if (res?.data?.data) {
      setCards((cs) => cs.map((c) => (c.id === id ? res.data.data : c)));
    }
  };

  const deleteCard = async (id: string) => {
    await settingsApi.deleteCard(id);
    setCards((cs) => cs.filter((c) => c.id !== id));
  };

  const startEdit = (card: any) => {
    setEditing((prev) => ({ ...prev, [card.id]: { ...card } }));
  };

  const cancelEdit = (id: string) => {
    setEditing((prev) => {
      const copy: Record<string, any> = { ...prev };
      delete copy[id];
      return copy;
    });
  };

  const saveEdit = async (id: string) => {
    const draft = editing[id];
    if (!draft) return;
    const allowed = [
      'type','title','description','is_active','visible_from','visible_to',
      'schedule_mode','active_days','start_time','end_time',
      'phone','email','whatsapp','content','links','attachments'
    ];
    const payload: any = {};
    for (const key of allowed) {
      if ((draft as any)[key] !== undefined) (payload as any)[key] = (draft as any)[key];
    }
    const cleaned = sanitizeCardPayload(payload);
    const res = await settingsApi.updateCard(id, cleaned);
    if (res?.data?.data) {
      setCards((cs) => cs.map((c) => (c.id === id ? res.data.data : c)));
      cancelEdit(id);
    }
  };

  if (loading) {
    return <div className="p-6">Loading settings...</div>;
  }

  // Create form validations (required fields)
  const titleInvalid = (newCard.title || '').trim().length === 0;
  const descriptionInvalid = (newCard.description || '').trim().length === 0;
  const mustHavePhone = newCard.type === 'contact';
  const phoneInvalid = mustHavePhone && (newCard.phone || '').trim().length === 0;
  const isCreateValid = !(titleInvalid || descriptionInvalid || phoneInvalid);

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        <p className="text-gray-600 mt-1">Manage Emergency Cards</p>
      </div>

      {/* Cards grid container */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 max-w-6xl">

      {/* Cards management */}
      <div className="bg-white rounded-xl shadow-sm p-6 md:col-span-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Phone className="w-5 h-5 text-gray-500" />
            <h2 className="text-lg font-semibold text-gray-900">Emergency Cards</h2>
          </div>
        </div>

        {/* New card form */}
        <div className="border rounded-lg p-4 mb-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                <select
                  value={newCard.type}
                  onChange={(e) => setNewCard((v: any) => ({ ...v, type: e.target.value }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                >
                  <option value="contact">Contact</option>
                  <option value="info">Info</option>
                </select>
              </div>

              {/* Newly created cards default to active; toggle appears on created cards */}

              {/* Schedule */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Visibility</label>
                <select
                  value={newCard.schedule_mode}
                onChange={(e) => setNewCard((v: any) => ({ ...v, schedule_mode: e.target.value }))}
                className="w-full border border-gray-300 rounded-lg px-3 py-2"
              >
                <option value="always">Always</option>
                <option value="weekly">By days and hours</option>
              </select>
            </div>
            {newCard.schedule_mode === 'weekly' && (
              <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Days</label>
                  <div className="grid grid-cols-4 gap-2 text-sm">
                    {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map((d, idx) => (
                      <label key={d} className="flex items-center gap-1">
                        <input type="checkbox" checked={(newCard.active_days || []).includes(idx)} onChange={(e) => setNewCard((v: any) => {
                          const set = new Set(v.active_days || []);
                          if (e.target.checked) set.add(idx); else set.delete(idx);
                          return { ...v, active_days: Array.from(set).sort() };
                        })} />
                        {d}
                      </label>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Start Time</label>
                  <input type="time" value={newCard.start_time || ''} onChange={(e) => setNewCard((v: any) => ({ ...v, start_time: e.target.value }))} className="w-full border border-gray-300 rounded-lg px-3 py-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">End Time</label>
                  <input type="time" value={newCard.end_time || ''} onChange={(e) => setNewCard((v: any) => ({ ...v, end_time: e.target.value }))} className="w-full border border-gray-300 rounded-lg px-3 py-2" />
                </div>
              </div>
            )}

              <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                  <input
                    value={newCard.title}
                    onChange={(e) => setNewCard((v: any) => ({ ...v, title: e.target.value }))}
                    className={`w-full border rounded-lg px-3 py-2 ${titleInvalid ? 'border-red-300 focus:ring-red-500 focus:border-red-500' : 'border-gray-300'}`}
                  />
                  {titleInvalid && <p className="text-xs text-red-600 mt-1">Title is required</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                  <input
                    value={newCard.description}
                    onChange={(e) => setNewCard((v: any) => ({ ...v, description: e.target.value }))}
                    className={`w-full border rounded-lg px-3 py-2 ${descriptionInvalid ? 'border-red-300 focus:ring-red-500 focus:border-red-500' : 'border-gray-300'}`}
                  />
                  {descriptionInvalid && <p className="text-xs text-red-600 mt-1">Description is required</p>}
                </div>
              </div>

              

            {newCard.type === 'contact' ? (
              <>
                <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                    <input
                      value={newCard.phone}
                      placeholder="E.164 format, e.g. +15551234567"
                      onChange={(e) => setNewCard((v: any) => ({ ...v, phone: e.target.value }))}
                      className={`w-full border rounded-lg px-3 py-2 ${phoneInvalid ? 'border-red-300 focus:ring-red-500 focus:border-red-500' : 'border-gray-300'}`}
                    />
                    {phoneInvalid && <p className="text-xs text-red-600 mt-1">Phone is required for contacts</p>}
                    <p className="text-xs text-gray-500 mt-1">Used for tel: links. Include country code and +.</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">WhatsApp</label>
                    <input
                      value={newCard.whatsapp}
                      placeholder="Digits only, e.g. 15551234567"
                      onChange={(e) => setNewCard((v: any) => ({ ...v, whatsapp: e.target.value }))}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2"
                    />
                    <p className="text-xs text-gray-500 mt-1">Used for wa.me links. Enter only numbers (no + or spaces).</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                    <input
                      value={newCard.email}
                      placeholder="name@example.com"
                      onChange={(e) => setNewCard((v: any) => ({ ...v, email: e.target.value }))}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2"
                    />
                    <p className="text-xs text-gray-500 mt-1">Used for mailto: links. Enter a valid email address.</p>
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Content</label>
                  <textarea rows={4} value={newCard.content} onChange={(e) => setNewCard((v: any) => ({ ...v, content: e.target.value }))} className="w-full border border-gray-300 rounded-lg px-3 py-2" />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2"><LinkIcon className="w-4 h-4" /> Links</label>
                  <div className="space-y-2">
                    {(newCard.links || []).map((ln: any, idx: number) => (
                      <div key={idx} className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        <input placeholder="Label" value={ln.label} onChange={(e) => setNewCard((v: any) => { const arr = [...(v.links || [])]; arr[idx] = { ...arr[idx], label: e.target.value }; return { ...v, links: arr }; })} className="border border-gray-300 rounded-lg px-3 py-2" />
                        <input placeholder="https://..." value={ln.url} onChange={(e) => setNewCard((v: any) => { const arr = [...(v.links || [])]; arr[idx] = { ...arr[idx], url: e.target.value }; return { ...v, links: arr }; })} className="border border-gray-300 rounded-lg px-3 py-2" />
                      </div>
                    ))}
                    <button onClick={() => setNewCard((v: any) => ({ ...v, links: [...(v.links || []), { label: '', url: '' }] }))} className="text-sm text-danger-700 hover:underline inline-flex items-center gap-1"><Plus className="w-4 h-4" /> Add link</button>
                  </div>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2"><FileText className="w-4 h-4" /> Attachments</label>
                  <div className="space-y-2">
                    {(newCard.attachments || []).map((att: any, idx: number) => (
                      <div key={idx} className="flex items-center justify-between bg-gray-50 rounded p-2">
                        <a href={att.url} target="_blank" rel="noreferrer" className="text-sm text-gray-700 hover:underline">{att.label || att.url}</a>
                        <button onClick={() => setNewCard((v: any) => ({ ...v, attachments: (v.attachments || []).filter((_: any, i: number) => i !== idx) }))} className="text-xs text-red-600">Remove</button>
                      </div>
                    ))}
                    <input type="file" onChange={async (e) => { const f = e.target.files?.[0]; if (!f) return; const res = await settingsApi.uploadAttachment(f); const data = res?.data?.data; if (data) { setNewCard((v: any) => ({ ...v, attachments: [ ...(v.attachments || []), { label: data.label, url: data.url } ] })); } e.currentTarget.value=''; }} />
                  </div>
                </div>
              </>
            )}
          </div>

          <div className="mt-4 flex items-center gap-3">
            <button onClick={createCard} disabled={creating || !isCreateValid} className="inline-flex items-center gap-2 px-4 py-2 bg-danger-600 text-white rounded-lg hover:bg-danger-700 disabled:opacity-60">
              <Plus className="w-4 h-4" /> {creating ? 'Creating...' : 'Create Card'}
            </button>
            
          </div>
        </div>

        {/* Existing cards grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 md:col-span-4">
          {cards.map((card) => {
            const isEditing = !!editing[card.id];
            return (
            <div key={card.id} className={`border rounded-lg p-4 bg-white ${isEditing ? 'md:col-span-4' : ''}`}>
              <div className="flex items-start">
                <div>
                  <div className="flex items-center gap-2">
                    {card.type === 'contact' ? <Phone className="w-4 h-4 text-gray-500" /> : <MessageSquare className="w-4 h-4 text-gray-500" />}
                    <h3 className="font-semibold text-gray-900">{card.title}</h3>
                  </div>
                  {isEditing && card.description && <p className="text-sm text-gray-600 mt-1">{card.description}</p>}
                  {isEditing && (
                    <div className="text-xs text-gray-500 mt-1">
                      {card.visible_from ? `From ${card.visible_from}` : 'No start'} - {card.visible_to ? `To ${card.visible_to}` : 'No end'}
                    </div>
                  )}
                </div>
              </div>

              {!isEditing && (
                <div className="mt-2 flex items-center gap-2">
                  <button
                    onClick={() => updateCard(card.id, { is_active: !card.is_active })}
                    className={`relative inline-flex h-4 w-8 items-center rounded-full transition ${card.is_active ? 'bg-green-500' : 'bg-gray-300'}`}
                    role="switch"
                    aria-checked={card.is_active}
                    title={card.is_active ? 'Visible' : 'Hidden'}
                  >
                    <span
                      className={`inline-block h-3 w-3 transform rounded-full bg-white shadow transition ${card.is_active ? 'translate-x-4' : 'translate-x-1'}`}
                    />
                  </button>
                  <button
                    onClick={() => startEdit(card)}
                    className="p-1 rounded hover:bg-gray-50"
                    title="Modify"
                    aria-label="Modify"
                  >
                    <Edit3 className="w-4 h-4 text-gray-700" />
                  </button>
                  <button
                    onClick={() => deleteCard(card.id)}
                    className="p-1 rounded hover:bg-red-50"
                    title="Delete"
                    aria-label="Delete"
                  >
                    <Trash2 className="w-4 h-4 text-red-600" />
                  </button>
                </div>
              )}

              {editing[card.id] && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3">
                <div>
                  <label className="block text-xs text-gray-600">Title</label>
                  <input
                    value={(editing[card.id]?.title ?? card.title) || ''}
                    disabled={!editing[card.id]}
                    onChange={(e) => editing[card.id] && setEditing((prev) => ({ ...prev, [card.id]: { ...(prev[card.id] || {}), title: e.target.value } }))}
                    className={`w-full border rounded-lg px-2 py-1 ${(editErrors[card.id]?.title) ? 'border-red-300 focus:ring-red-500 focus:border-red-500' : 'border-gray-300'}`}
                  />
                  {editErrors[card.id]?.title && <p className="text-xs text-red-600 mt-1">{editErrors[card.id]?.title}</p>}
                </div>
                <div>
                  <label className="block text-xs text-gray-600">Description</label>
                  <input
                    value={(editing[card.id]?.description ?? card.description) || ''}
                    disabled={!editing[card.id]}
                    onChange={(e) => editing[card.id] && setEditing((prev) => ({ ...prev, [card.id]: { ...(prev[card.id] || {}), description: e.target.value } }))}
                    className={`w-full border rounded-lg px-2 py-1 ${(editErrors[card.id]?.description) ? 'border-red-300 focus:ring-red-500 focus:border-red-500' : 'border-gray-300'}`}
                  />
                  {editErrors[card.id]?.description && <p className="text-xs text-red-600 mt-1">{editErrors[card.id]?.description}</p>}
                </div>
                  <div className={`md:col-span-2 grid grid-cols-1 md:grid-cols-3 gap-3`}>
                  <div>
                    <label className="block text-xs text-gray-600">Visibility</label>
                    <select
                      value={(editing[card.id]?.schedule_mode ?? card.schedule_mode) || 'always'}
                      disabled={!editing[card.id]}
                      onChange={(e) => editing[card.id] && setEditing((prev) => ({ ...prev, [card.id]: { ...(prev[card.id] || {}), schedule_mode: e.target.value } }))}
                      className="w-full border border-gray-300 rounded-lg px-2 py-1"
                    >
                      <option value="always">Always</option>
                      <option value="weekly">By days and hours</option>
                    </select>
                  </div>
                  {(((editing[card.id]?.schedule_mode) ?? card.schedule_mode) || 'always') === 'weekly' && (
                    <>
                      <div className="md:col-span-2">
                        <label className="block text-xs text-gray-600">Days</label>
                        <div className="grid grid-cols-7 gap-2 text-xs">
                          {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map((d, idx) => (
                            <label key={d} className="flex items-center gap-1">
                              <input
                                type="checkbox"
                                checked={Array.isArray((editing[card.id]?.active_days ?? card.active_days)) && (editing[card.id]?.active_days ?? card.active_days).includes(idx)}
                                disabled={!editing[card.id]}
                                onChange={(e) => {
                                  if (!editing[card.id]) return;
                                  const current = (editing[card.id]?.active_days ?? card.active_days) || [];
                                  const set = new Set(current);
                                  if (e.target.checked) set.add(idx); else set.delete(idx);
                                  setEditing((prev) => ({ ...prev, [card.id]: { ...(prev[card.id] || {}), active_days: Array.from(set).sort() } }));
                                }}
                              />
                              {d}
                            </label>
                          ))}
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs text-gray-600">Start</label>
                        <input type="time" value={(editing[card.id]?.start_time ?? card.start_time) || ''} disabled={!editing[card.id]} onChange={(e) => editing[card.id] && setEditing((prev) => ({ ...prev, [card.id]: { ...(prev[card.id] || {}), start_time: e.target.value } }))} className="w-full border border-gray-300 rounded-lg px-2 py-1" />
                      </div>
                      <div>
                        <label className="block text-xs text-gray-600">End</label>
                        <input type="time" value={(editing[card.id]?.end_time ?? card.end_time) || ''} disabled={!editing[card.id]} onChange={(e) => editing[card.id] && setEditing((prev) => ({ ...prev, [card.id]: { ...(prev[card.id] || {}), end_time: e.target.value } }))} className="w-full border border-gray-300 rounded-lg px-2 py-1" />
                      </div>
                    </>
                  )}
                </div>

                {card.type === 'contact' ? (
                  <>
                    <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-xs text-gray-600">Phone</label>
                        <input
                          value={(editing[card.id]?.phone ?? card.phone) || ''}
                          placeholder="+15551234567"
                          disabled={!editing[card.id]}
                          onChange={(e) => editing[card.id] && setEditing((prev) => ({ ...prev, [card.id]: { ...(prev[card.id] || {}), phone: e.target.value } }))}
                          className={`w-full border rounded-lg px-2 py-1 ${(editErrors[card.id]?.phone) ? 'border-red-300 focus:ring-red-500 focus:border-red-500' : 'border-gray-300'}`}
                        />
                        {editErrors[card.id]?.phone && <p className="text-xs text-red-600 mt-1">{editErrors[card.id]?.phone}</p>}
                      </div>
                      <div>
                        <label className="block text-xs text-gray-600">WhatsApp</label>
                        <input
                          value={(editing[card.id]?.whatsapp ?? card.whatsapp) || ''}
                          placeholder="15551234567"
                          disabled={!editing[card.id]}
                          onChange={(e) => editing[card.id] && setEditing((prev) => ({ ...prev, [card.id]: { ...(prev[card.id] || {}), whatsapp: e.target.value } }))}
                          className="w-full border border-gray-300 rounded-lg px-2 py-1"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-gray-600">Email</label>
                        <input
                          value={(editing[card.id]?.email ?? card.email) || ''}
                          placeholder="name@example.com"
                          disabled={!editing[card.id]}
                          onChange={(e) => editing[card.id] && setEditing((prev) => ({ ...prev, [card.id]: { ...(prev[card.id] || {}), email: e.target.value } }))}
                          className="w-full border border-gray-300 rounded-lg px-2 py-1"
                        />
                      </div>
                    </div>
                  </>
                ) : (
                  <div className={`md:col-span-2`}>
                    <label className="block text-xs text-gray-600">Content</label>
                    <textarea rows={3} value={(editing[card.id]?.content ?? card.content) || ''} disabled={!editing[card.id]} onChange={(e) => editing[card.id] && setEditing((prev) => ({ ...prev, [card.id]: { ...(prev[card.id] || {}), content: e.target.value } }))} className="w-full border border-gray-300 rounded-lg px-2 py-1" />
                    <div className="mt-2">
                      <label className="block text-xs text-gray-600 mb-1">Attachments</label>
                      <div className="space-y-2">
                        {Array.isArray((editing[card.id]?.attachments ?? card.attachments)) && (editing[card.id]?.attachments ?? card.attachments).map((att: any, idx: number) => (
                          <div key={idx} className="flex items-center justify-between bg-gray-50 rounded p-2">
                            <a href={att.url} target="_blank" rel="noreferrer" className="text-xs text-gray-700 hover:underline">{att.label || att.url}</a>
                            {editing[card.id] && (
                              <button onClick={() => setEditing((prev) => { const list = [ ...((prev[card.id]?.attachments ?? card.attachments) || []) ]; list.splice(idx,1); return { ...prev, [card.id]: { ...(prev[card.id] || card), attachments: list } }; })} className="text-xs text-red-600">Remove</button>
                            )}
                          </div>
                        ))}
                        {editing[card.id] && (
                          <input type="file" onChange={async (e) => { const f = e.target.files?.[0]; if (!f) return; const res = await settingsApi.uploadAttachment(f); const data = res?.data?.data; if (data) { setEditing((prev) => { const list = [ ...((prev[card.id]?.attachments ?? card.attachments) || []), { label: data.label, url: data.url } ]; return { ...prev, [card.id]: { ...(prev[card.id] || card), attachments: list } }; }); } e.currentTarget.value=''; }} />
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
              )}
              <div className="mt-3">
                {editing[card.id] && (
                  <div className="flex gap-2">
                    <button onClick={() => saveEdit(card.id)} className="px-3 py-1 bg-danger-600 text-white rounded-md hover:bg-danger-700">Save</button>
                    <button onClick={() => cancelEdit(card.id)} className="px-3 py-1 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200">Cancel</button>
                  </div>
                )}
              </div>
            </div>
          );
          })}
        </div>
      </div>
      </div>
    </div>
  );
}
