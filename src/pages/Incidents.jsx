import { useCallback, useEffect, useMemo, useState } from 'react';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import api, { errorMessage, unwrapList } from '../utils/api';
import { moduleByKey } from '../config/modules';
import {
  asText, labelFor, normalizeIncident, PRIORITIES, STATUSES, valueFor, WRITE_KEYS,
} from '../config/incident.config';
import {
  Alert, ConfirmDialog, EmptyState, Modal, Pagination, PriorityBadge, Spinner, StatusBadge,
} from '../components/ui';
import { formatDate } from '../utils/format';

const ENDPOINT = moduleByKey('incidents').endpoint;
const PAGE_SIZE = 10;
const PRIORITY_RANK = { low: 1, medium: 2, high: 3, critical: 4 };
const rank = (p) => PRIORITY_RANK[String(p ?? '').toLowerCase()] || 0;

const EMPTY_FORM = { title: '', description: '', location: '', priority: PRIORITIES[1].value, status: STATUSES[0].value, assignedTo: '' };

function IncidentForm({ initial, onSubmit, onCancel, busy, error }) {
  const [form, setForm] = useState(initial);
  const [errors, setErrors] = useState({});
  const set = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    const next = {};
    if (!form.title.trim()) next.title = 'Enter a title.';
    if (!form.location.trim()) next.location = 'Enter the incident location.';
    setErrors(next);
    if (Object.keys(next).length === 0) onSubmit(form);
  };

  return (
    <form id="incident-form" onSubmit={submit} noValidate className="form">
      <Alert>{error}</Alert>
      <label className="field">
        <span>Title</span>
        <input name="title" value={form.title} onChange={set} aria-invalid={Boolean(errors.title)} />
        {errors.title && <small className="field-error">{errors.title}</small>}
      </label>
      <label className="field">
        <span>Location</span>
        <input name="location" value={form.location} onChange={set} aria-invalid={Boolean(errors.location)} />
        {errors.location && <small className="field-error">{errors.location}</small>}
      </label>
      <label className="field">
        <span>Description</span>
        <textarea name="description" rows={4} value={form.description} onChange={set} />
      </label>
      <div className="form-row">
        <label className="field">
          <span>Priority</span>
          <select name="priority" value={form.priority} onChange={set}>
            {PRIORITIES.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
          </select>
        </label>
        <label className="field">
          <span>Status</span>
          <select name="status" value={form.status} onChange={set}>
            {STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
        </label>
      </div>
      <label className="field">
        <span>Assigned responder</span>
        <input name="assignedTo" value={form.assignedTo} onChange={set} />
      </label>
      <div className="modal-foot inline-foot">
        <button type="button" className="btn" onClick={onCancel} disabled={busy}>Cancel</button>
        <button className="btn btn-primary" disabled={busy}>{busy ? 'Saving...' : 'Save incident'}</button>
      </div>
    </form>
  );
}

function IncidentDetail({ incident, onClose, onEdit }) {
  const history = [...incident.history].reverse();
  return (
    <Modal
      title={incident.title}
      onClose={onClose}
      wide
      footer={<><button className="btn" onClick={onClose}>Close</button><button className="btn btn-primary" onClick={onEdit}>Edit incident</button></>}
    >
      <dl className="detail-grid">
        <div><dt>Incident ID</dt><dd className="mono">{incident.id}</dd></div>
        <div><dt>Reported</dt><dd>{formatDate(incident.reportedAt)}</dd></div>
        <div><dt>Location</dt><dd>{incident.location || '-'}</dd></div>
        <div><dt>Assigned responder</dt><dd>{incident.assignedTo || 'Unassigned'}</dd></div>
        <div><dt>Status</dt><dd><StatusBadge value={incident.status} /></dd></div>
        <div><dt>Priority</dt><dd><PriorityBadge value={incident.priority} /></dd></div>
      </dl>
      <h3 className="subhead">Description</h3>
      <p>{incident.description || 'No description recorded.'}</p>
      <h3 className="subhead">Status history</h3>
      {history.length === 0 ? (
        <p className="muted">The backend has not recorded any status changes for this incident.</p>
      ) : (
        <ol className="timeline">
          {history.map((h, i) => (
            <li key={i}>
              <StatusBadge value={h.status ?? h.to ?? h} />
              <small>
                {formatDate(h.changedAt ?? h.date ?? h.createdAt ?? h.timestamp)}
                {asText(h.changedBy ?? h.by ?? h.user) ? ` by ${asText(h.changedBy ?? h.by ?? h.user)}` : ''}
              </small>
            </li>
          ))}
        </ol>
      )}
    </Modal>
  );
}

export default function Incidents() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [notice, setNotice] = useState('');
  const [query, setQuery] = useState('');
  const [priority, setPriority] = useState('all');
  const [status, setStatus] = useState('all');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState(null);      // null | 'new' | incident
  const [viewing, setViewing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const { data } = await api.get(ENDPOINT);
      setRows(unwrapList(data).map(normalizeIncident));
    } catch (err) {
      setLoadError(errorMessage(err, 'Incidents could not be loaded.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { setPage(1); }, [query, priority, status, sort]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = rows.filter((i) => {
      if (priority !== 'all' && labelFor(PRIORITIES, i.priority) !== priority) return false;
      if (status !== 'all' && labelFor(STATUSES, i.status) !== status) return false;
      if (!q) return true;
      return [i.title, i.location, i.description, i.assignedTo, i.id].some((v) => String(v ?? '').toLowerCase().includes(q));
    });
    list = [...list].sort((a, b) => {
      if (sort === 'oldest') return new Date(a.reportedAt) - new Date(b.reportedAt);
      if (sort === 'priority-high') return rank(labelFor(PRIORITIES, b.priority)) - rank(labelFor(PRIORITIES, a.priority));
      if (sort === 'priority-low') return rank(labelFor(PRIORITIES, a.priority)) - rank(labelFor(PRIORITIES, b.priority));
      return new Date(b.reportedAt) - new Date(a.reportedAt);
    });
    return list;
  }, [rows, query, priority, status, sort]);

  const pageRows = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const openNew = () => { setFormError(''); setEditing('new'); };
  const openEdit = (incident) => { setViewing(null); setFormError(''); setEditing(incident); };

  const initialFor = (incident) =>
    incident === 'new'
      ? EMPTY_FORM
      : {
          title: incident.title,
          description: incident.description,
          location: incident.location,
          priority: valueFor(PRIORITIES, incident.priority) || EMPTY_FORM.priority,
          status: valueFor(STATUSES, incident.status) || EMPTY_FORM.status,
          assignedTo: incident.assignedTo,
        };

  const save = async (form) => {
    setBusy(true);
    setFormError('');
    const payload = {};
    Object.keys(WRITE_KEYS).forEach((k) => {
      if (form[k] !== '' && form[k] !== undefined) payload[WRITE_KEYS[k]] = form[k];
    });
    try {
      if (editing === 'new') await api.post(ENDPOINT, payload);
      else await api.put(`${ENDPOINT}/${editing.id}`, payload);
      setNotice(editing === 'new' ? 'Incident created.' : 'Incident updated.');
      setEditing(null);
      await load();
    } catch (err) {
      setFormError(errorMessage(err, 'The incident could not be saved.'));
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    setBusy(true);
    try {
      await api.delete(`${ENDPOINT}/${deleting.id}`);
      setNotice('Incident deleted.');
      setDeleting(null);
      await load();
    } catch (err) {
      setLoadError(errorMessage(err, 'The incident could not be deleted.'));
      setDeleting(null);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <h1>Incidents</h1>
          <p className="muted">Report, track and resolve emergency incidents.</p>
        </div>
        <button className="btn btn-primary" onClick={openNew}><Plus size={18} /> New incident</button>
      </header>

      <Alert kind="success" onClose={() => setNotice('')}>{notice}</Alert>
      <Alert onClose={() => setLoadError('')}>{loadError}</Alert>

      <div className="toolbar">
        <div className="search">
          <Search size={16} />
          <input placeholder="Search by title, location, responder or ID" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search incidents" />
        </div>
        <select value={priority} onChange={(e) => setPriority(e.target.value)} aria-label="Filter by priority">
          <option value="all">All priorities</option>
          {PRIORITIES.map((p) => <option key={p.value} value={p.label}>{p.label}</option>)}
        </select>
        <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status">
          <option value="all">All statuses</option>
          {STATUSES.map((s) => <option key={s.value} value={s.label}>{s.label}</option>)}
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort incidents">
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
          <option value="priority-high">Priority: high to low</option>
          <option value="priority-low">Priority: low to high</option>
        </select>
      </div>

      <div className="card table-card">
        {loading ? (
          <Spinner label="Loading incidents" />
        ) : filtered.length === 0 ? (
          <EmptyState
            title={rows.length === 0 ? 'No incidents yet' : 'No incidents match these filters'}
            text={rows.length === 0 ? 'Report the first incident to start tracking the response.' : 'Try a different search or clear a filter.'}
            action={rows.length === 0 && <button className="btn btn-primary" onClick={openNew}>New incident</button>}
          />
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr><th>Incident</th><th>Location</th><th>Priority</th><th>Status</th><th>Responder</th><th>Reported</th><th aria-label="Actions" /></tr>
              </thead>
              <tbody>
                {pageRows.map((i) => (
                  <tr key={i.id}>
                    <td><button className="link-btn" onClick={() => setViewing(i)}>{i.title}</button></td>
                    <td>{i.location || '-'}</td>
                    <td><PriorityBadge value={i.priority} /></td>
                    <td><StatusBadge value={i.status} /></td>
                    <td>{i.assignedTo || 'Unassigned'}</td>
                    <td>{formatDate(i.reportedAt)}</td>
                    <td className="row-actions">
                      <button className="icon-btn" onClick={() => openEdit(i)} aria-label={`Edit ${i.title}`}><Pencil size={16} /></button>
                      <button className="icon-btn danger" onClick={() => setDeleting(i)} aria-label={`Delete ${i.title}`}><Trash2 size={16} /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Pagination page={page} pageSize={PAGE_SIZE} total={filtered.length} onPage={setPage} />
      </div>

      {editing && (
        <Modal title={editing === 'new' ? 'New incident' : 'Edit incident'} onClose={() => !busy && setEditing(null)}>
          <IncidentForm initial={initialFor(editing)} onSubmit={save} onCancel={() => setEditing(null)} busy={busy} error={formError} />
        </Modal>
      )}
      {viewing && <IncidentDetail incident={viewing} onClose={() => setViewing(null)} onEdit={() => openEdit(viewing)} />}
      {deleting && (
        <ConfirmDialog
          title="Delete incident"
          message={`Delete "${deleting.title}"? This cannot be undone.`}
          busy={busy}
          onConfirm={remove}
          onCancel={() => setDeleting(null)}
        />
      )}
    </div>
  );
}
