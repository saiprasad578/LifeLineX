// Maps between what the UI shows and what the backend stores.
// `value` is sent to the backend. Change it if your enum uses different strings.

export const STATUSES = [
  { value: 'reported', label: 'Reported' },
  { value: 'verified', label: 'Verified' },
  { value: 'in-progress', label: 'In Progress' },
  { value: 'resolved', label: 'Resolved' },
  { value: 'closed', label: 'Closed' },
];

export const PRIORITIES = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'critical', label: 'Critical' },
];

// Field names used when reading an incident. The first key found wins.
export const READ_KEYS = {
  title: ['title', 'name', 'incidentTitle', 'type'],
  description: ['description', 'details'],
  location: ['location', 'address'],
  priority: ['priority', 'severity'],
  status: ['status'],
  assignedTo: ['assignedTo', 'responder', 'assignedResponder'],
  reportedAt: ['reportedAt', 'createdAt', 'date'],
  history: ['statusHistory', 'history'],
};

// Field names used when saving an incident.
export const WRITE_KEYS = {
  title: 'title',
  description: 'description',
  location: 'location',
  priority: 'priority',
  status: 'status',
  assignedTo: 'assignedTo',
};

const squash = (v) => String(v ?? '').toLowerCase().replace(/[^a-z0-9]/g, '');

export function labelFor(list, raw) {
  if (raw === undefined || raw === null || raw === '') return 'Unknown';
  const key = squash(raw);
  const hit = list.find((o) => squash(o.value) === key || squash(o.label) === key);
  return hit ? hit.label : String(raw);
}

export function valueFor(list, raw) {
  const key = squash(raw);
  const hit = list.find((o) => squash(o.value) === key || squash(o.label) === key);
  return hit ? hit.value : raw;
}

export const isOpen = (status) => !['resolved', 'closed'].includes(squash(status));
export const isResolved = (status) => squash(status) === 'resolved';
export const isCritical = (priority) => squash(priority) === 'critical';
export const isPending = (status) => squash(status).includes('pending');

export function pick(obj, keys) {
  for (const k of keys) {
    if (obj?.[k] !== undefined && obj?.[k] !== null) return obj[k];
  }
  return undefined;
}

export function asText(v) {
  if (v === undefined || v === null || v === '') return '';
  if (typeof v === 'object') return v.name || v.fullName || v.email || v.title || v._id || '';
  return String(v);
}

// Turn a raw backend record into a predictable shape for the UI.
export function normalizeIncident(raw) {
  const r = (k) => pick(raw, READ_KEYS[k]);
  return {
    id: raw._id || raw.id,
    title: asText(r('title')) || 'Untitled incident',
    description: asText(r('description')),
    location: asText(r('location')),
    priority: r('priority'),
    status: r('status'),
    assignedTo: asText(r('assignedTo')),
    reportedAt: r('reportedAt'),
    updatedAt: raw.updatedAt,
    history: Array.isArray(r('history')) ? r('history') : [],
    raw,
  };
}
