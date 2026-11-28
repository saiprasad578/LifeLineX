import { NavLink } from 'react-router-dom';
import { LogOut, PanelLeftClose, PanelLeftOpen, ShieldAlert, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { activeModules, DashboardIcon, NAV_SECTIONS } from '../config/modules';

function Item({ to, icon: Icon, label, collapsed, onNavigate, end }) {
  return (
    <NavLink
      to={to}
      end={end}
      onClick={onNavigate}
      title={collapsed ? label : undefined}
      className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
    >
      <Icon size={18} />
      <span className="nav-label">{label}</span>
    </NavLink>
  );
}

export default function Sidebar({ collapsed, onToggle, mobileOpen, onCloseMobile }) {
  const { user, logout } = useAuth();
  const modules = activeModules();
  const name = user?.name || user?.fullName || user?.email || 'Signed in';
  const initial = String(name).trim().charAt(0).toUpperCase() || 'U';

  return (
    <>
      {mobileOpen && <div className="scrim" onClick={onCloseMobile} />}
      <aside className={`sidebar ${collapsed ? 'collapsed' : ''} ${mobileOpen ? 'mobile-open' : ''}`}>
        <div className="brand">
          <ShieldAlert size={24} className="brand-mark" />
          <span className="brand-name nav-label">LifeLineX</span>
          <button type="button" className="icon-btn on-dark show-mobile" onClick={onCloseMobile} aria-label="Close menu">
            <X size={18} />
          </button>
        </div>

        <nav className="nav" aria-label="Main">
          <div className="nav-group">
            <div className="nav-heading">OVERVIEW</div>
            <Item to="/" end icon={DashboardIcon} label="Dashboard" collapsed={collapsed} onNavigate={onCloseMobile} />
          </div>

          {NAV_SECTIONS.map((section) => {
            const items = modules.filter((m) => m.section === section);
            if (!items.length) return null;
            return (
              <div className="nav-group" key={section}>
                <div className="nav-heading">{section}</div>
                {items.map((m) => (
                  <Item key={m.key} to={m.path} icon={m.icon} label={m.label} collapsed={collapsed} onNavigate={onCloseMobile} />
                ))}
              </div>
            );
          })}
        </nav>

        <div className="sidebar-foot">
          <div className="profile">
            <span className="avatar">{initial}</span>
            <div className="profile-text nav-label">
              <strong>{name}</strong>
              {user?.role && <small>{user.role}</small>}
            </div>
          </div>
          <button type="button" className="nav-item logout" onClick={logout} title={collapsed ? 'Sign out' : undefined}>
            <LogOut size={18} />
            <span className="nav-label">Sign out</span>
          </button>
          <button type="button" className="nav-item hide-mobile" onClick={onToggle} title={collapsed ? 'Expand menu' : undefined}>
            {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
            <span className="nav-label">Collapse menu</span>
          </button>
        </div>
      </aside>
    </>
  );
}
