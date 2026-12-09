
import {
  Activity,
  ArrowDown,
  ArrowUp,
  Droplets,
  TrendingUp,
} from 'lucide-react';

const iconMap = {
  average: Activity,
  highest: ArrowUp,
  lowest: ArrowDown,
  count: Droplets,
};

export default function StatCard({
  title,
  value,
  unit,
  description,
  type,
  accent,
}) {
  const Icon = iconMap[type] || TrendingUp;

  return (
    <article className={`stat-card stat-${accent || type}`}>
      <div className="stat-card-top">
        <div className="stat-icon">
          <Icon size={20} />
        </div>
        <span className="stat-label">{title}</span>
      </div>

      <div className="stat-number">
        {value ?? '—'}
        {value !== null && value !== undefined && unit && (
          <small>{unit}</small>
        )}
      </div>

      <p>{description}</p>
    </article>
  );
}
