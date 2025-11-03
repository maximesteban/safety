import { FormEvent, useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { settingsApi } from '../../lib/api';
import {
  FileText,
  Phone,
  Link as LinkIcon,
  Trash2,
  Plus,
  MessageSquare,
  Edit3,
  X,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';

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

const dayLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const defaultCard = {
  type: 'contact',
  title: '',
  description: '',
  is_active: true,
  schedule_mode: 'always',
  active_days: [] as number[],
  start_time: '',
  end_time: '',
  visible_from: '',
  visible_to: '',
  phone: '',
  email: '',
  whatsapp: '',
  content: '',
  links: [] as Array<{ label: string; url: string }>,
  attachments: [] as Array<{ label: string; url: string }>,
};

type ModalState =
  | null
  | {
      mode: 'create';
    }
  | {
      mode: 'edit';
      cardId: string;
    };

// Always render modal in current document body
const getModalContainer = () => document.body;

export default function AdminSettings() {
  const [loading, setLoading] = useState(true);
  const [cards, setCards] = useState<any[]>([]);
  const [modalState, setModalState] = useState<ModalState>(null);
  const [formData, setFormData] = useState<any>(defaultCard);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const cardsRes = await settingsApi.listCards('admin');
        if (active && cardsRes?.data) {
          setCards(cardsRes.data);
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const isInfoCard = formData.type === 'info';
  const isContactCard = formData.type === 'contact';

  const showSuccess = (message: string) => {
    setFeedback({ type: 'success', message });
    setTimeout(() => setFeedback(null), 3000);
  };

  const showError = (message: string) => {
    setFeedback({ type: 'error', message });
    setTimeout(() => setFeedback(null), 5000);
  };

  const openCreateModal = () => {
    setFormData({ ...defaultCard });
    setModalState({ mode: 'create' });
  };

  const openEditModal = (card: any) => {
    setFormData({
      ...defaultCard,
      ...card,
      start_time: card.start_time || '',
      end_time: card.end_time || '',
      visible_from: card.visible_from || '',
      visible_to: card.visible_to || '',
      links: Array.isArray(card.links) ? card.links.map((ln: any) => ({ ...ln })) : [],
      attachments: Array.isArray(card.attachments) ? card.attachments.map((att: any) => ({ ...att })) : [],
    });
    setModalState({ mode: 'edit', cardId: card.id });
  };

  const closeModal = () => {
    setModalState(null);
    setFormData({ ...defaultCard });
    setSubmitting(false);
  };

  const updateFormField = (key: string, value: any) => {
    setFormData((prev: any) => ({ ...prev, [key]: value }));
  };

  const toggleWeeklyDay = (dayIndex: number) => {
    setFormData((prev: any) => {
      const set = new Set(prev.active_days || []);
      if (set.has(dayIndex)) {
        set.delete(dayIndex);
      } else {
        set.add(dayIndex);
      }
      return { ...prev, active_days: Array.from(set).sort() };
    });
  };

  const updateLink = (idx: number, key: 'label' | 'url', value: string) => {
    setFormData((prev: any) => {
      const list = [...(prev.links || [])];
      const current = { ...(list[idx] || { label: '', url: '' }) };
      current[key] = value;
      list[idx] = current;
      return { ...prev, links: list };
    });
  };

  const removeLink = (idx: number) => {
    setFormData((prev: any) => {
      const list = [...(prev.links || [])];
      list.splice(idx, 1);
      return { ...prev, links: list };
    });
  };

  const updateAttachmentLabel = (idx: number, value: string) => {
    setFormData((prev: any) => {
      const list = [...(prev.attachments || [])];
      const current = { ...(list[idx] || { label: '', url: '' }) };
      current.label = value;
      list[idx] = current;
      return { ...prev, attachments: list };
    });
  };

  const removeAttachment = (idx: number) => {
    setFormData((prev: any) => {
      const list = [...(prev.attachments || [])];
      list.splice(idx, 1);
      return { ...prev, attachments: list };
    });
  };

  const uploadAttachment = async (file?: File | null) => {
    if (!file) return;
    const res = await settingsApi.uploadAttachment(file);
    const data = res?.data?.data;
    if (data) {
      setFormData((prev: any) => ({
        ...prev,
        attachments: [...(prev.attachments || []), { label: data.label, url: data.url }],
      }));
    }
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!modalState) return;
    setSubmitting(true);
    const payload = sanitizeCardPayload(formData);
    try {
      if (modalState.mode === 'create') {
        const res = await settingsApi.createCard(payload);
        if (res?.data?.data) {
          setCards((prev) => [res.data.data, ...prev]);
          showSuccess('Card created successfully.');
          closeModal();
        }
      } else if (modalState.mode === 'edit' && modalState.cardId) {
        const res = await settingsApi.updateCard(modalState.cardId, payload);
        if (res?.data?.data) {
          setCards((prev) => prev.map((c) => (c.id === modalState.cardId ? res.data.data : c)));
          showSuccess('Card updated successfully.');
          closeModal();
        }
      }
    } catch (error) {
      showError('There was a problem saving the card. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const toggleVisibility = async (card: any) => {
    const res = await settingsApi.updateCard(card.id, { is_active: !card.is_active });
    if (res?.data?.data) {
      setCards((prev) => prev.map((c) => (c.id === card.id ? res.data.data : c)));
    }
  };

  const deleteCard = async (cardId: string) => {
    const confirmation = window.confirm('Delete this card? This action cannot be undone.');
    if (!confirmation) return;
    await settingsApi.deleteCard(cardId);
    setCards((prev) => prev.filter((c) => c.id !== cardId));
    showSuccess('Card deleted.');
  };

  const cardListEmpty = !loading && cards.length === 0;

  const titleInvalid = (formData.title || '').trim().length === 0;
  const descriptionInvalid = (formData.description || '').trim().length === 0;
  const phoneInvalid = isContactCard && (formData.phone || '').trim().length === 0;

  const submitDisabled = submitting || titleInvalid || descriptionInvalid || phoneInvalid;

  const scheduleSummary = useMemo(() => {
    if (formData.schedule_mode !== 'weekly') return 'Always visible';
    const days =
      Array.isArray(formData.active_days) && formData.active_days.length > 0
        ? formData.active_days.map((d: number) => dayLabels[d]).join(', ')
        : 'Selected days';
    const timeWindow =
      formData.start_time && formData.end_time ? `${formData.start_time}–${formData.end_time}` : 'All day';
    return `${days} • ${timeWindow}`;
  }, [formData.active_days, formData.end_time, formData.schedule_mode, formData.start_time]);

  if (loading) {
    return <div className="p-6">Loading settings...</div>;
  }

  return (
    <>
      <div className="p-6">
        <div className="mb-6 flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
            <p className="text-gray-600">Manage Emergency Cards</p>
          </div>
          <button
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 rounded-lg bg-danger-600 px-4 py-2 text-white shadow-sm transition hover:bg-danger-700"
          >
            <Plus className="h-4 w-4" />
            Create card
          </button>
        </div>

        {feedback && (
          <div
            className={`mb-4 flex items-start gap-2 rounded-lg border px-4 py-3 text-sm ${
              feedback.type === 'success'
                ? 'border-green-200 bg-green-50 text-green-800'
                : 'border-red-200 bg-red-50 text-red-800'
            }`}
          >
            {feedback.type === 'success' ? <CheckCircle2 className="mt-0.5 h-4 w-4" /> : <AlertCircle className="mt-0.5 h-4 w-4" />}
            <span>{feedback.message}</span>
          </div>
        )}

        <div className="rounded-xl bg-white p-6 shadow-sm">
          {cardListEmpty ? (
            <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-gray-300 py-10 text-center text-gray-600">
              <FileText className="h-10 w-10 text-gray-400" />
              <div>
                <p className="text-lg font-semibold text-gray-800">No emergency cards yet</p>
                <p className="text-sm text-gray-500">Create your first card to share contact information or emergency instructions.</p>
              </div>
              <button
                onClick={openCreateModal}
                className="inline-flex items-center gap-2 rounded-lg border border-danger-600 px-4 py-2 text-danger-700 transition hover:bg-danger-50"
              >
                <Plus className="h-4 w-4" />
                Create card
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3 xl:grid-cols-4">
              {cards.map((card) => (
                <div key={card.id} className="flex flex-col rounded-lg border p-5 shadow-sm">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <div className="rounded-lg bg-gray-100 p-2">
                        {card.type === 'contact' ? (
                          <Phone className="h-5 w-5 text-gray-600" />
                        ) : (
                          <MessageSquare className="h-5 w-5 text-gray-600" />
                        )}
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">{card.title}</h3>
                        <p className="text-sm text-gray-500">{card.description}</p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center gap-2 text-xs text-gray-500">
                    <span className="rounded-full bg-gray-100 px-2 py-1 font-medium uppercase tracking-wide text-gray-600">
                      {card.type}
                    </span>
                    {card.schedule_mode === 'weekly' ? (
                      <span>
                        {Array.isArray(card.active_days) && card.active_days.length > 0
                          ? card.active_days.map((d: number) => dayLabels[d]).join(', ')
                          : 'Custom schedule'}
                        {card.start_time && card.end_time && ` • ${card.start_time}–${card.end_time}`}
                      </span>
                    ) : (
                      <span>Always visible</span>
                    )}
                    {!card.is_active && <span className="font-medium text-red-600">Hidden</span>}
                  </div>

                  <div className="mt-4 flex-1 space-y-3 text-sm text-gray-700">
                    {card.type === 'contact' ? (
                      <>
                        {card.phone && (
                          <div>
                            <p className="text-xs uppercase text-gray-500">Phone</p>
                            <p className="font-medium text-gray-900">{card.phone}</p>
                          </div>
                        )}
                        {card.whatsapp && (
                          <div>
                            <p className="text-xs uppercase text-gray-500">WhatsApp</p>
                            <p className="font-medium text-gray-900">{card.whatsapp}</p>
                          </div>
                        )}
                        {card.email && (
                          <div>
                            <p className="text-xs uppercase text-gray-500">Email</p>
                            <p className="font-medium text-gray-900">{card.email}</p>
                          </div>
                        )}
                      </>
                    ) : (
                      <>
                        {card.content && <p className="whitespace-pre-line">{card.content}</p>}
                        {Array.isArray(card.links) && card.links.length > 0 && (
                          <div>
                            <p className="text-xs uppercase text-gray-500">Links</p>
                            <div className="space-y-1">
                              {card.links.map((ln: any, idx: number) => (
                                <a
                                  key={idx}
                                  href={ln.url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="block text-danger-700 hover:underline"
                                >
                                  {ln.label || ln.url}
                                </a>
                              ))}
                            </div>
                          </div>
                        )}
                        {Array.isArray(card.attachments) && card.attachments.length > 0 && (
                          <div>
                            <p className="text-xs uppercase text-gray-500">Documents</p>
                            <div className="space-y-1">
                              {card.attachments.map((att: any, idx: number) => (
                                <a
                                  key={idx}
                                  href={att.url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="block text-gray-700 hover:underline"
                                >
                                  {att.label || att.url}
                                </a>
                              ))}
                            </div>
                          </div>
                        )}
                      </>
                    )}
                  </div>

                  <div className="mt-6 flex items-center justify-between">
                    <button
                      onClick={() => toggleVisibility(card)}
                      className={`relative inline-flex h-5 w-10 items-center rounded-full transition ${
                        card.is_active ? 'bg-green-500' : 'bg-gray-300'
                      }`}
                      role="switch"
                      aria-checked={card.is_active}
                      title={card.is_active ? 'Visible' : 'Hidden'}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition ${
                          card.is_active ? 'translate-x-5' : 'translate-x-1'
                        }`}
                      />
                    </button>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => openEditModal(card)}
                        className="rounded-md p-2 text-gray-600 transition hover:bg-gray-100"
                        title="Modify"
                        aria-label="Modify"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => deleteCard(card.id)}
                        className="rounded-md p-2 text-red-600 transition hover:bg-red-50"
                        title="Delete"
                        aria-label="Delete"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {modalState && createPortal(
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-black bg-opacity-50 p-4"
          onClick={closeModal}
        >
          <div
            className="relative w-full max-w-3xl max-h-[90vh] overflow-auto rounded-xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 flex items-center justify-between border-b bg-white px-6 py-4">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">
                  {modalState.mode === 'create' ? 'Create card' : 'Edit card'}
                </h2>
                <p className="text-sm text-gray-500">Publish contact information or emergency instructions.</p>
              </div>
              <button onClick={closeModal} className="rounded-md p-2 text-gray-500 transition hover:bg-gray-100">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="px-6 py-4">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Type</label>
                  <select
                    value={formData.type}
                    onChange={(e) => updateFormField('type', e.target.value)}
                    className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2"
                  >
                    <option value="contact">Contact</option>
                    <option value="info">Info</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Visibility</label>
                  <select
                    value={formData.schedule_mode}
                    onChange={(e) => updateFormField('schedule_mode', e.target.value)}
                    className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2"
                  >
                    <option value="always">Always</option>
                    <option value="weekly">By days and hours</option>
                  </select>
                  <p className="mt-1 text-xs text-gray-500">{scheduleSummary}</p>
                </div>

                {formData.schedule_mode === 'weekly' && (
                  <>
                    <div className="md:col-span-2">
                      <label className="mb-1 block text-sm font-medium text-gray-700">Active days</label>
                      <div className="grid grid-cols-7 gap-2 text-sm">
                        {dayLabels.map((label, idx) => (
                          <label key={label} className="flex items-center gap-1 rounded border border-gray-200 px-2 py-1">
                            <input
                              type="checkbox"
                              checked={(formData.active_days || []).includes(idx)}
                              onChange={() => toggleWeeklyDay(idx)}
                              className="rounded border-gray-300 text-danger-600 focus:ring-danger-500"
                            />
                            {label}
                          </label>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Start time</label>
                      <input
                        type="time"
                        value={formData.start_time || ''}
                        onChange={(e) => updateFormField('start_time', e.target.value)}
                        className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">End time</label>
                      <input
                        type="time"
                        value={formData.end_time || ''}
                        onChange={(e) => updateFormField('end_time', e.target.value)}
                        className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2"
                      />
                    </div>
                  </>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700">Title</label>
                  <input
                    value={formData.title}
                    onChange={(e) => updateFormField('title', e.target.value)}
                    className={`mt-1 w-full rounded-lg border px-3 py-2 ${
                      titleInvalid ? 'border-red-300 focus:border-red-500 focus:ring-red-500' : 'border-gray-300'
                    }`}
                  />
                  {titleInvalid && <p className="mt-1 text-xs text-red-600">Title is required.</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Description</label>
                  <input
                    value={formData.description}
                    onChange={(e) => updateFormField('description', e.target.value)}
                    className={`mt-1 w-full rounded-lg border px-3 py-2 ${
                      descriptionInvalid ? 'border-red-300 focus:border-red-500 focus:ring-red-500' : 'border-gray-300'
                    }`}
                  />
                  {descriptionInvalid && <p className="mt-1 text-xs text-red-600">Description is required.</p>}
                </div>

                {isContactCard && (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Phone</label>
                      <input
                        value={formData.phone}
                        onChange={(e) => updateFormField('phone', e.target.value)}
                        placeholder="E.164 format, e.g. +15551234567"
                        className={`mt-1 w-full rounded-lg border px-3 py-2 ${
                          phoneInvalid ? 'border-red-300 focus:border-red-500 focus:ring-red-500' : 'border-gray-300'
                        }`}
                      />
                      {phoneInvalid && <p className="mt-1 text-xs text-red-600">Phone is required for contact cards.</p>}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">WhatsApp</label>
                      <input
                        value={formData.whatsapp || ''}
                        onChange={(e) => updateFormField('whatsapp', e.target.value)}
                        placeholder="Digits only, e.g. 15551234567"
                        className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Email</label>
                      <input
                        value={formData.email || ''}
                        onChange={(e) => updateFormField('email', e.target.value)}
                        placeholder="name@example.com"
                        className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2"
                      />
                    </div>
                  </>
                )}

                {isInfoCard && (
                  <>
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700">Content</label>
                      <textarea
                        rows={4}
                        value={formData.content || ''}
                        onChange={(e) => updateFormField('content', e.target.value)}
                        className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="mb-2 flex items-center gap-2 text-sm font-medium text-gray-700">
                        <LinkIcon className="h-4 w-4" />
                        Links
                      </label>
                      <div className="space-y-3">
                        {(formData.links || []).map((ln: any, idx: number) => (
                          <div key={idx} className="grid grid-cols-1 gap-2 md:grid-cols-2">
                            <input
                              placeholder="Label"
                              value={ln.label || ''}
                              onChange={(e) => updateLink(idx, 'label', e.target.value)}
                              className="rounded-lg border border-gray-300 px-3 py-2"
                            />
                            <div className="flex gap-2">
                              <input
                                placeholder="https://..."
                                value={ln.url || ''}
                                onChange={(e) => updateLink(idx, 'url', e.target.value)}
                                className="flex-1 rounded-lg border border-gray-300 px-3 py-2"
                              />
                              <button
                                type="button"
                                onClick={() => removeLink(idx)}
                                className="rounded-md border border-gray-200 px-3 py-2 text-sm text-gray-600 transition hover:bg-gray-100"
                              >
                                Remove
                              </button>
                            </div>
                          </div>
                        ))}
                        <button
                          type="button"
                          onClick={() =>
                            setFormData((prev: any) => ({
                              ...prev,
                              links: [...(prev.links || []), { label: '', url: '' }],
                            }))
                          }
                          className="inline-flex items-center gap-1 text-sm text-danger-700 hover:underline"
                        >
                          <Plus className="h-4 w-4" />
                          Add link
                        </button>
                      </div>
                    </div>

                    <div className="md:col-span-2">
                      <label className="mb-2 flex items-center gap-2 text-sm font-medium text-gray-700">
                        <FileText className="h-4 w-4" />
                        Attachments
                      </label>
                      <div className="space-y-3">
                        {(formData.attachments || []).map((att: any, idx: number) => (
                          <div key={idx} className="flex flex-col gap-2 rounded-lg border border-gray-200 p-3 md:flex-row md:items-center">
                            <input
                              value={att.label || ''}
                              onChange={(e) => updateAttachmentLabel(idx, e.target.value)}
                              placeholder="Display name"
                              className="flex-1 rounded-lg border border-gray-300 px-3 py-2"
                            />
                            <a
                              href={att.url}
                              target="_blank"
                              rel="noreferrer"
                              className="text-sm text-danger-700 hover:underline"
                            >
                              Preview
                            </a>
                            <button
                              type="button"
                              onClick={() => removeAttachment(idx)}
                              className="rounded-md border border-gray-200 px-3 py-2 text-sm text-gray-600 transition hover:bg-gray-100"
                            >
                              Remove
                            </button>
                          </div>
                        ))}
                        <input
                          type="file"
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            await uploadAttachment(file);
                            e.currentTarget.value = '';
                          }}
                          className="text-sm text-gray-600"
                        />
                        <p className="text-xs text-gray-500">Uploaded files are saved and linked automatically.</p>
                      </div>
                    </div>
                  </>
                )}
              </div>

              <div className="mt-6 flex items-center justify-end gap-3 border-t border-gray-100 pt-4">
                <button
                  type="button"
                  onClick={closeModal}
                  className="rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-700 transition hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitDisabled}
                  className="inline-flex items-center gap-2 rounded-lg bg-danger-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-danger-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? 'Saving...' : modalState.mode === 'create' ? 'Create card' : 'Save changes'}
                </button>
              </div>
            </form>
          </div>
        </div>,
        getModalContainer()
      )}
    </>
  );
}
