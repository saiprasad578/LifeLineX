import { useCallback, useEffect, useMemo, useState } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import api, { errorMessage, unwrapList } from '../utils/api';
import { moduleByKey } from '../config/modules';
import { Alert, ConfirmDialog, EmptyState, Modal, Pagination, Spinner } from '../components/ui';
import { formatDate, prettyKey } from '../utils/format';

const PAGE_SIZE = 10;
const HIDDEN = new Set(['_id', '__v', 'id', 'createdAt', 'updatedAt']);
const ISO_DATE = /^\d{4}-\d{2}-\d{2}(T|$)/;

const isPlain = (v) => v === null || ['string', 'number', 'boolean'].includes(typeof v);

function columnsFrom(rows) {
  const keys = [];
  rows.slice(0, 20).forEach((r) => Object.keys(r).forEach((k) => {
    if (!HIDDEN.has(k) && !keys.includes(k)) keys.push(k);
  }));
  return keys.slice(0, 6);
}

function display(value) {
  if (value === null || value === undefined || value === '') return '-';
  if (typeof value === 'boolean') return value ? 'Yes' : 'No';
  if (typeof value === 'string' && ISO_DATE.test(value) && value.length > 9) return formatDate(value, value.includes('T'));
  if (Array.isArray(value)) return `${value.length} item${value.length === 1 ? '' : 's'}`;
  if (typeof value === 'object') return value.name || value.title || value.email || value._id || 'Details';
  return String(value);
}

function fieldKind(value) {
  if (typeof value === 'number') return 'number';
  if (typeof value === 'boolean') return 'boolean';
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T/.test(value)) return 'datetime-local';
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) return 'date';
  return 'text';
}

const toInput = (kind, v) => {
  if (v === undefined || v === null) return kind === 'boolean' ? false : '';
  if (kind === 'datetime-local') return new Date(v).toISOString().slice(0, 16);
  return v;
};

function RecordForm({ sample, record, onSubmit, onCancel, busy, error }) {
  // Fields are inferred from an existing record, since each module has its own schema.
  const fields = useMemo(() => {
    const source = sample || record || {};
    return Object.keys(source)
      .filter((k) => !HIDDEN.has(k) && isPlain(source[k]))
      .map((k) => ({ key: k, kind: fieldKind(source[k]) }));
  }, [sample, record]);

  const [values, setValues] = useState(() =>
    Object.fromEntries(fields.map((f) => [f.key, toInput(f.kind, record?.[f.key])]))
  );
  const [json, setJson] = useState(() => JSON.stringify(record ? stripMeta(record) : {}, null, 2));
  const [jsonError, setJsonError] = useState('');
  const useJson = fields.length === 0;

  const submit = (e) => {
    e.preventDefault();
    if (useJson) {
      try {
        onSubmit(JSON.parse(json));
      } catch {
        setJsonError('This is not valid JSON.');
      }
      return;
    }
    const payload = {};
    fields.forEach((f) => {
      const v = values[f.key];
      if (f.kind === 'number') payload[f.key] = v === '' ? null : Number(v);
      else if (f.kind === 'datetime-local') payload[f.key] = v ? new Date(v).toISOString() : null;
      else payload[f.key] = v;
    });
    onSubmit(payload);
  };

  return (
    <form id="record-form" onSubmit={submit} className="form" noValidate>
      <Alert>{error}</Alert>
      {useJson ? (
        <label className="field">
          <span>Record data (JSON)</span>
          <textarea rows={10} className="mono" value={json} onChange={(e) => { setJson(e.target.value); setJsonError(''); }} />
          <small className="muted">No existing records were found to infer fields from, so enter the data as JSON.</small>
          {jsonError && <small className="field-error">{jsonError}</small>}
        </label>
      ) : (
        fields.map((f) => (
          <label key={f.key} className={f.kind === 'boolean' ? 'field field-check' : 'field'}>
            <span>{prettyKey(f.key)}</span>
            {f.kind === 'boolean' ? (
              <input type="checkbox" checked={Boolean(values[f.key])} onChange={(e) => setValues((v) => ({ ...v, [f.key]: e.target.checked }))} />
            ) : (
              <input type={f.kind} value={values[f.key]} onChange={(e) => setValues((v) => ({ ...v, [f.key]: e.target.value }))} />
            )}
          </label>
        ))
      )}
      <div className="modal-foot inline-foot">
        <button type="button" className="btn" onClick={onCancel} disabled={busy}>Cancel</button>
        <button className="btn btn-primary" disabled={busy}>{busy ? 'Saving...' : 'Save'}</button>
      </div>
    </form>
  );
}

function stripMeta(r) {
  const copy = { ...r };
  ['_id', '__v', 'createdAt', 'updatedAt'].forEach((k) => delete copy[k]);
  return copy;
}

export default function ModulePage() {
  const { moduleKey } = useParams();
  const mod = moduleByKey(moduleKey);

  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState('');

  const load = useCallback(async () => {
    if (!mod) return;
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get(mod.endpoint);
      setRows(unwrapList(data));
    } catch (err) {
      setRows([]);
      setError(err.response?.status === 404
        ? `The backend has no ${mod.endpoint} endpoint. Update it in src/config/modules.js or set enabled: false.`
        : errorMessage(err, `${mod.label} could not be loaded.`));
    } finally {
      setLoading(false);
    }
  }, [mod]);

  useEffect(() => { setQuery(''); setPage(1); setNotice(''); load(); }, [load]);
  useEffect(() => { setPage(1); }, [query]);

  const columns = useMemo(() => columnsFrom(rows), [rows]);
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) => JSON.stringify(r).toLowerCase().includes(q));
  }, [rows, query]);
  const pageRows = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  if (!mod || !mod.enabled || mod.custom) return <Navigate to="/" replace />;

  const save = async (payload) => {
    setBusy(true);
    setFormError('');
    try {
      if (editing === 'new') await api.post(mod.endpoint, payload);
      else await api.put(`${mod.endpoint}/${editing._id || editing.id}`, payload);
      setNotice(editing === 'new' ? 'Record created.' : 'Record updated.');
      setEditing(null);
      await load();
    } catch (err) {
      setFormError(errorMessage(err, 'The record could not be saved.'));
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    setBusy(true);
    try {
      await api.delete(`${mod.endpoint}/${deleting._id || deleting.id}`);
      setNotice('Record deleted.');
      setDeleting(null);
      await load();
    } catch (err) {
      setError(errorMessage(err, 'The record could not be deleted.'));
      setDeleting(null);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <h1>{mod.label}</h1>
          <p className="muted">{mod.description}</p>
        </div>
        <button className="btn btn-primary" onClick={() => { setFormError(''); setEditing('new'); }}><Plus size={18} /> Add record</button>
      </header>

      <div className="mini-stats">
        <div><strong>{rows.length}</strong><span>Total records</span></div>
        <div><strong>{filtered.length}</strong><span>Matching search</span></div>
      </div>

      <Alert kind="success" onClose={() => setNotice('')}>{notice}</Alert>
      <Alert onClose={() => setError('')}>{error}</Alert>

      <div className="toolbar">
        <div className="search">
          <Search size={16} />
          <input placeholder={`Search ${mod.label.toLowerCase()}`} value={query} onChange={(e) => setQuery(e.target.value)} aria-label={`Search ${mod.label}`} />
        </div>
      </div>

      <div className="card table-card">
        {loading ? (
          <Spinner label={`Loading ${mod.label.toLowerCase()}`} />
        ) : filtered.length === 0 ? (
          <EmptyState
            title={rows.length === 0 ? `No ${mod.label.toLowerCase()} yet` : 'Nothing matches your search'}
            text={rows.length === 0 && !error ? 'Add the first record to get started.' : undefined}
          />
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>{columns.map((c) => <th key={c}>{prettyKey(c)}</th>)}<th aria-label="Actions" /></tr>
              </thead>
              <tbody>
                {pageRows.map((r, idx) => (
                  <tr key={r._id || r.id || idx}>
                    {columns.map((c) => <td key={c}>{display(r[c])}</td>)}
                    <td className="row-actions">
                      <button className="icon-btn" onClick={() => { setFormError(''); setEditing(r); }} aria-label="Edit record"><Pencil size={16} /></button>
                      <button className="icon-btn danger" onClick={() => setDeleting(r)} aria-label="Delete record"><Trash2 size={16} /></button>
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
        <Modal title={editing === 'new' ? `Add to ${mod.label}` : `Edit ${mod.label} record`} onClose={() => !busy && setEditing(null)}>
          <RecordForm
            sample={rows[0]}
            record={editing === 'new' ? null : editing}
            onSubmit={save}
            onCancel={() => setEditing(null)}
            busy={busy}
            error={formError}
          />
        </Modal>
      )}
      {deleting && (
        <ConfirmDialog title="Delete record" message="Delete this record? This cannot be undone." busy={busy} onConfirm={remove} onCancel={() => setDeleting(null)} />
      )}
    </div>
  );
}
