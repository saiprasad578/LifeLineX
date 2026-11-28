import {
  LayoutDashboard, AlertTriangle, Ban, Languages, FileText, Megaphone, Radio, Truck,
  CloudRain, CalendarClock, MessageSquare, Package, CheckSquare, ClipboardCheck, Users,
  Building2, DollarSign, Star, SlidersHorizontal,
} from 'lucide-react';

// One entry per backend module. `endpoint` is the REST collection path.
// Set `enabled: false` (or delete the entry) for any module your backend does not expose.
export const MODULES = [
  { key: 'incidents', label: 'Incidents', path: '/incidents', endpoint: '/incidents', icon: AlertTriangle, section: 'INCIDENT MANAGEMENT', custom: true, enabled: true,
    description: 'Report, track and resolve emergency incidents.' },

  { key: 'road-blockages', label: 'Road Blockages', path: '/modules/road-blockages', endpoint: '/road-blockages', icon: Ban, section: 'INCIDENT MANAGEMENT', enabled: true,
    description: 'Roads that are closed or restricted because of an incident.' },
  { key: 'incident-translations', label: 'Incident Translations', path: '/modules/incident-translations', endpoint: '/incident-translations', icon: Languages, section: 'INCIDENT MANAGEMENT', enabled: true,
    description: 'Translated incident notices for affected communities.' },
  { key: 'situation-reports', label: 'Situation Reports', path: '/modules/situation-reports', endpoint: '/situation-reports', icon: FileText, section: 'INCIDENT MANAGEMENT', enabled: true,
    description: 'Periodic reports on how each situation is developing.' },
  { key: 'public-announcements', label: 'Public Announcements', path: '/modules/public-announcements', endpoint: '/public-announcements', icon: Megaphone, section: 'INCIDENT MANAGEMENT', enabled: true,
    description: 'Messages published to the public during an emergency.' },

  { key: 'communication-channels', label: 'Communication Channels', path: '/modules/communication-channels', endpoint: '/communication-channels', icon: Radio, section: 'OPERATIONS', enabled: true,
    description: 'Radio, phone and messaging channels used by response teams.' },
  { key: 'transportation-requests', label: 'Transportation Requests', path: '/modules/transportation-requests', endpoint: '/transportation-requests', icon: Truck, section: 'OPERATIONS', enabled: true,
    description: 'Vehicle and transport requests raised by field teams.' },
  { key: 'weather-assessments', label: 'Weather Assessments', path: '/modules/weather-assessments', endpoint: '/weather-assessments', icon: CloudRain, section: 'OPERATIONS', enabled: true,
    description: 'Weather conditions that affect response operations.' },
  { key: 'shift-schedules', label: 'Shift Schedules', path: '/modules/shift-schedules', endpoint: '/shift-schedules', icon: CalendarClock, section: 'OPERATIONS', enabled: true,
    description: 'Who is on duty, and when.' },
  { key: 'communication-transcripts', label: 'Communication Transcripts', path: '/modules/communication-transcripts', endpoint: '/communication-transcripts', icon: MessageSquare, section: 'OPERATIONS', enabled: true,
    description: 'Recorded transcripts of operational communications.' },

  { key: 'medical-inventory', label: 'Medical Inventory', path: '/modules/medical-inventory', endpoint: '/medical-inventory', icon: Package, section: 'RESOURCE MANAGEMENT', enabled: true,
    description: 'Medical supplies in stock and where they are held.' },
  { key: 'resource-approvals', label: 'Resource Approvals', path: '/modules/resource-approvals', endpoint: '/resource-approvals', icon: CheckSquare, section: 'RESOURCE MANAGEMENT', enabled: true,
    description: 'Resource requests waiting for a decision.' },
  { key: 'facility-inspections', label: 'Facility Inspections', path: '/modules/facility-inspections', endpoint: '/facility-inspections', icon: ClipboardCheck, section: 'RESOURCE MANAGEMENT', enabled: true,
    description: 'Inspection results for shelters, hospitals and depots.' },
  { key: 'volunteer-attendance', label: 'Volunteer Attendance', path: '/modules/volunteer-attendance', endpoint: '/volunteer-attendance', icon: Users, section: 'RESOURCE MANAGEMENT', enabled: true,
    description: 'Volunteer check-ins and hours served.' },
  { key: 'infrastructure-damage', label: 'Infrastructure Damage', path: '/modules/infrastructure-damage', endpoint: '/infrastructure-damage', icon: Building2, section: 'RESOURCE MANAGEMENT', enabled: true,
    description: 'Damage reported to buildings, roads, power and water.' },

  { key: 'incident-costs', label: 'Incident Costs', path: '/modules/incident-costs', endpoint: '/incident-costs', icon: DollarSign, section: 'ANALYTICS', enabled: true,
    description: 'What each incident has cost to respond to.' },
  { key: 'response-feedback', label: 'Response Feedback', path: '/modules/response-feedback', endpoint: '/response-feedback', icon: Star, section: 'ANALYTICS', enabled: true,
    description: 'Feedback collected after a response.' },
  { key: 'dashboard-preferences', label: 'Dashboard Preferences', path: '/modules/dashboard-preferences', endpoint: '/dashboard-preferences', icon: SlidersHorizontal, section: 'ANALYTICS', enabled: true,
    description: 'Saved dashboard settings.' },
];

// Optional collection used for the "Response team availability" panel.
export const RESPONDERS_ENDPOINT = '/responders';

export const NAV_SECTIONS = ['INCIDENT MANAGEMENT', 'OPERATIONS', 'RESOURCE MANAGEMENT', 'ANALYTICS'];

export const activeModules = () => MODULES.filter((m) => m.enabled);
export const moduleByKey = (key) => MODULES.find((m) => m.key === key);
export const DashboardIcon = LayoutDashboard;
