import { useNavigate } from 'react-router-dom';

import {
  Activity,
  CalendarDays,
  ChartNoAxesCombined,
  LayoutDashboard,
  LogOut,
  PlusCircle,
  HeartPulse,
  Stethoscope,
} from 'lucide-react';

export default function Sidebar({ activeSection, onNavigate, onLogout, user }) {
  const navigate = useNavigate();
  const items = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'readings', label: 'Readings', icon: Activity },
    { id: 'analytics', label: 'Analytics', icon: ChartNoAxesCombined },
    { id: 'history', label: 'History', icon: CalendarDays },
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-icon">
          <HeartPulse size={23} />
        </div>
        <div>
          <h2>Sweety</h2>
          <span>HEALTH TRACKER</span>
        </div>
      </div>

      <div className="sidebar-section-label">MENU</div>

      <nav className="sidebar-nav">
        {items.map((item) => {
          const Icon = item.icon;

          return (
            <button
              type="button"
              key={item.id}
              className={`nav-item ${
                activeSection === item.id ? 'active' : ''
              }`}
              onClick={() => onNavigate(item.id)}
            >
              <Icon size={19} />
              <span>{item.label}</span>
              {activeSection === item.id && (
                <span className="nav-active-dot" />
              )}
            </button>
          );
        })}
      </nav>

      <button type="button" className="nav-item doctor-discovery-link" onClick={() => navigate('/doctors')}><Stethoscope size={19}/><span>Find a doctor</span></button>
      

      <div className="sidebar-tip">
        <div className="tip-icon">
          <HeartPulse size={20} />
        </div>
        <h3>Your health matters</h3>
        <p>
          Small steps and consistent tracking can help you understand
          your glucose patterns.
        </p>
      </div>

      <div className="sidebar-user">
        <div className="avatar">
          {user?.name?.charAt(0)?.toUpperCase() || 'U'}
        </div>

        <div className="sidebar-user-info">
          <strong>{user?.name || 'User'}</strong>
          <span>Personal account</span>
        </div>

        <button
          type="button"
          className="icon-button logout-icon"
          onClick={onLogout}
          title="Log out"
          aria-label="Log out"
        >
          <LogOut size={18} />
        </button>
      </div>
    </aside>
  );
}
