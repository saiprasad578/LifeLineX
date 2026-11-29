import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import { Activity, AlertOctagon, AlertTriangle, CheckCircle2, ClipboardList, Package, ShieldAlert } from 'lucide-react';
import api, { unwrapList } from '../utils/api';
import { moduleByKey, RESPONDERS_ENDPOINT } from '../config/modules';
import {
  asText, isCritical, isOpen, isPending, isResolved, labelFor, normalizeIncident,
  pick, PRIORITIES, STATUSES,
} from '../config/incident.config';
import { Alert, Card, EmptyState, PriorityBadge, Spinner, StatCard, StatusBadge } from '../components/ui';
import { dayKey, formatDate, lastNDays, shortDay } from '../utils/format';

const COLORS = { navy: '#111827', red: '#DC2626', blue: '#2563EB', gray: '#9CA3AF', amber: '#D97706', green: '#16A34A' };
const PRIORITY_COLORS = { Low: COLORS.gray, Medium: COLORS.blue, High: COLORS.amber, Critical: COLORS.red };

const fetchList = async (endpoint) => {
  const { data } = await api.get(endpoint);
  return unwrapList(data);
};

const QTY_KEYS = ['quantity', 'stock', 'available', 'count', 'units'];
const sumQuantity = (rows) =>
  rows.reduce((total, r) => {
    const n = Number(pick(r, QTY_KEYS));
    return total + (Number.isFinite(n) ? n : 0);
  }, 0);

function countBy(items, getLabel) {
  const map = new Map();
  items.forEach((i) => {
    const key = getLabel(i);
    map.set(key, (map.get(key) || 0) + 1);
  });
  return [...map.entries()].map(([name, value]) => ({ name, value }));
}

export default function Dashboard() {
  const [state, setState] = useState({ loading: true, incidents: [], approvals: null, inventory: null, responders: null, failed: false });

  useEffect(() => {
    let alive = true;
    (async () => {
      const [inc, app, inv, res] = await Promise.allSettled([
        fetchList(moduleByKey('incidents').endpoint),
        fetchList(moduleByKey('resource-approvals').endpoint),
        fetchList(moduleByKey('medical-inventory').endpoint),
        fetchList(RESPONDERS_ENDPOINT),
      ]);
      if (!alive) return;
      setState({
        loading: false,
        failed: inc.status === 'rejected',
        incidents: inc.status === 'fulfilled' ? inc.value.map(normalizeIncident) : [],
        approvals: app.status === 'fulfilled' ? app.value : null,
        inventory: inv.status === 'fulfilled' ? inv.value : null,
        responders: res.status === 'fulfilled' ? res.value : null,
      });
    })();
    return () => { alive = false; };
  }, []);

  const d = useMemo(() => {
    const { incidents, approvals, inventory } = state;
    const days = lastNDays(14);
    const reported = Object.fromEntries(days.map((k) => [k, 0]));
    const resolved = Object.fromEntries(days.map((k) => [k, 0]));
    incidents.forEach((i) => {
      const r = dayKey(i.reportedAt);
      if (r in reported) reported[r] += 1;
      if (isResolved(i.status)) {
        const u = dayKey(i.updatedAt);
        if (u in resolved) resolved[u] += 1;
      }
    });
    const trend = days.map((k) => ({ day: shortDay(k), Reported: reported[k], Resolved: resolved[k] }));

    const bySeverity = PRIORITIES.map((p) => ({
      name: p.label,
      value: incidents.filter((i) => labelFor(PRIORITIES, i.priority) === p.label).length,
    }));
    const byStatus = countBy(incidents, (i) => labelFor(STATUSES, i.status));

    const pendingApprovals = approvals ? approvals.filter((a) => isPending(pick(a, ['status', 'state']))) : null;
    const approvalsByStatus = approvals ? countBy(approvals, (a) => asText(pick(a, ['status', 'state'])) || 'Unknown') : null;

    return {
      trend, bySeverity, byStatus, approvalsByStatus, pendingApprovals,
      total: incidents.length,
      active: incidents.filter((i) => isOpen(i.status)).length,
      resolvedCount: incidents.filter((i) => isResolved(i.status)).length,
      critical: incidents.filter((i) => isCritical(i.priority) && isOpen(i.status)),
      inventoryTotal: inventory ? sumQuantity(inventory) : null,
      recent: [...incidents].sort((a, b) => new Date(b.reportedAt) - new Date(a.reportedAt)).slice(0, 6),
      activity: [...incidents]
        .filter((i) => i.updatedAt || i.reportedAt)
        .sort((a, b) => new Date(b.updatedAt || b.reportedAt) - new Date(a.updatedAt || a.reportedAt))
        .slice(0, 6),
    };
  }, [state]);

  if (state.loading) return <Spinner label="Loading operations data" />;

  const unavailable = '-';
  const responders = state.responders;
  const availableResponders = responders
    ? responders.filter((r) => /avail|active|on.?duty|free/i.test(String(pick(r, ['status', 'availability']) ?? '')))
    : null;

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <h1>Operations dashboard</h1>
          <p className="muted">Live view of incidents, resources and response activity.</p>
        </div>
      </header>

      {state.failed && <Alert>Incident data could not be loaded. Check that the backend is running and that you are signed in.</Alert>}

      <div className="stat-grid">
        <StatCard label="Total incidents" value={d.total} icon={ClipboardList} tone="navy" />
        <StatCard label="Active incidents" value={d.active} icon={Activity} tone="blue" />
        <StatCard label="Resolved incidents" value={d.resolvedCount} icon={CheckCircle2} tone="green" />
        <StatCard label="Critical incidents" value={d.critical.length} icon={AlertOctagon} tone="red" hint="Open and critical" />
        <StatCard label="Pending resource requests" value={d.pendingApprovals ? d.pendingApprovals.length : unavailable} icon={ShieldAlert} tone="amber" />
        <StatCard label="Medical inventory units" value={d.inventoryTotal !== null ? d.inventoryTotal.toLocaleString() : unavailable} icon={Package} tone="blue" />
      </div>

      <div className="grid-2">
        <Card title="Incident trend, last 14 days">
          <div className="chart">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={d.trend} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid stroke="#E5E7EB" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="Reported" stroke={COLORS.red} strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="Resolved" stroke={COLORS.blue} strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card title="Incidents by severity">
          <div className="chart">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={d.bySeverity} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid stroke="#E5E7EB" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="value" name="Incidents" radius={[4, 4, 0, 0]}>
                  {d.bySeverity.map((e) => <Cell key={e.name} fill={PRIORITY_COLORS[e.name] || COLORS.gray} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card title="Status distribution">
          {d.byStatus.length === 0 ? (
            <EmptyState title="No incidents yet" text="Status distribution appears once incidents are reported." />
          ) : (
            <div className="chart">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={d.byStatus} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={2}>
                    {d.byStatus.map((e, i) => <Cell key={e.name} fill={[COLORS.navy, COLORS.blue, COLORS.amber, COLORS.green, COLORS.gray][i % 5]} />)}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>

        <Card title="Resource requests by status">
          {!d.approvalsByStatus ? (
            <EmptyState title="Resource data unavailable" text="The resource approvals endpoint did not respond." />
          ) : d.approvalsByStatus.length === 0 ? (
            <EmptyState title="No resource requests" text="Requests appear here once they are submitted." />
          ) : (
            <div className="chart">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={d.approvalsByStatus} layout="vertical" margin={{ top: 8, right: 16, left: 8, bottom: 0 }}>
                  <CartesianGrid stroke="#E5E7EB" horizontal={false} />
                  <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12 }} />
                  <YAxis type="category" dataKey="name" width={90} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="value" name="Requests" fill={COLORS.blue} radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>
      </div>

      <div className="grid-2">
        <Card title="Critical emergency alerts" action={<Link to="/incidents" className="link">View all</Link>}>
          {d.critical.length === 0 ? (
            <EmptyState title="No open critical incidents" text="Critical incidents that need attention appear here." />
          ) : (
            <ul className="list">
              {d.critical.slice(0, 5).map((i) => (
                <li key={i.id} className="list-row">
                  <div>
                    <strong>{i.title}</strong>
                    <small>{i.location || 'Location not recorded'} - {formatDate(i.reportedAt)}</small>
                  </div>
                  <StatusBadge value={i.status} />
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Recent incidents" action={<Link to="/incidents" className="link">Manage</Link>}>
          {d.recent.length === 0 ? (
            <EmptyState title="No incidents reported" />
          ) : (
            <ul className="list">
              {d.recent.map((i) => (
                <li key={i.id} className="list-row">
                  <div>
                    <strong>{i.title}</strong>
                    <small>{formatDate(i.reportedAt)}</small>
                  </div>
                  <PriorityBadge value={i.priority} />
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Recent operational activity">
          {d.activity.length === 0 ? (
            <EmptyState title="No activity yet" />
          ) : (
            <ul className="list">
              {d.activity.map((i) => (
                <li key={i.id} className="list-row">
                  <div>
                    <strong>{i.title}</strong>
                    <small>Updated {formatDate(i.updatedAt || i.reportedAt)}</small>
                  </div>
                  <StatusBadge value={i.status} />
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Pending approvals" action={<Link to="/modules/resource-approvals" className="link">Review</Link>}>
          {!d.pendingApprovals ? (
            <EmptyState title="Approvals unavailable" text="The resource approvals endpoint did not respond." />
          ) : d.pendingApprovals.length === 0 ? (
            <EmptyState title="Nothing waiting" text="No resource requests are pending a decision." />
          ) : (
            <ul className="list">
              {d.pendingApprovals.slice(0, 5).map((a, idx) => (
                <li key={a._id || a.id || idx} className="list-row">
                  <div>
                    <strong>{asText(pick(a, ['resource', 'item', 'title', 'name', 'requestedItem'])) || 'Resource request'}</strong>
                    <small>{formatDate(a.createdAt)}</small>
                  </div>
                  <span className="badge status-pending">Pending</span>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Response team availability" className="span-2">
          {!responders ? (
            <EmptyState title="Team data unavailable" text={`No response was received from ${RESPONDERS_ENDPOINT}. Update RESPONDERS_ENDPOINT in src/config/modules.js if your backend uses a different path.`} />
          ) : responders.length === 0 ? (
            <EmptyState title="No responders registered" />
          ) : (
            <div className="team-summary">
              <div><strong>{availableResponders.length}</strong><span>available</span></div>
              <div><strong>{responders.length - availableResponders.length}</strong><span>unavailable or other</span></div>
              <div><strong>{responders.length}</strong><span>total responders</span></div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
