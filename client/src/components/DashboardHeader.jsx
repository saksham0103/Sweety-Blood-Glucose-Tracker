
import { Bell, CalendarDays, Menu, Sparkles } from 'lucide-react';
import { formatDate } from '../utils/dates';

export default function DashboardHeader({
  user,
  date,
  onDateChange,
  onMenuClick,
}) {
  return (
    <header className="dashboard-header">
      <div className="header-left">
        <button
          type="button"
          className="icon-button mobile-menu"
          onClick={onMenuClick}
          aria-label="Open navigation"
        >
          <Menu size={22} />
        </button>

        <div>
          <div className="eyebrow">
            <Sparkles size={14} />
            YOUR PERSONAL HEALTH SPACE
          </div>

          <h1>Good to see you, {user?.name?.split(' ')[0]}!</h1>

          <p>Let's take a look at your health today.</p>
        </div>
      </div>

      <div className="header-actions">
        <div className="date-control">
          <CalendarDays size={17} />

          <div>
            <span>Viewing date</span>
            <input
              type="date"
              value={date}
              onChange={(event) => {
                if (event.target.value) onDateChange(event.target.value);
              }}
            />
          </div>
        </div>

        <div className="header-avatar" title={user?.name}>
          {user?.name?.charAt(0)?.toUpperCase() || 'U'}
        </div>
      </div>
    </header>
  );
}
