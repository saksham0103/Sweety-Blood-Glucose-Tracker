
import { BarChart3, CalendarDays } from 'lucide-react';
import { formatRange } from '../utils/dates';

export default function ReportCard({ title, report }) {
  const { summary, range } = report;

  return (
    <article className="report-card">
      <div className="report-card-heading">
        <div className="report-icon">
          <BarChart3 size={19} />
        </div>

        <div>
          <h3>{title}</h3>
          <p>
            <CalendarDays size={13} />
            {formatRange(range.from, range.to)}
          </p>
        </div>
      </div>

      {summary.count === 0 ? (
        <div className="report-empty">
          No readings available for this period.
        </div>
      ) : (
        <div className="report-metrics">
          <div>
            <span>Average</span>
            <strong>
              {Number(summary.average).toFixed(1)}
              <small> mg/dL</small>
            </strong>
          </div>

          <div>
            <span>Highest</span>
            <strong>{summary.highest}</strong>
          </div>

          <div>
            <span>Lowest</span>
            <strong>{summary.lowest}</strong>
          </div>

          <div>
            <span>Total readings</span>
            <strong>{summary.count}</strong>
          </div>
        </div>
      )}
    </article>
  );
}
