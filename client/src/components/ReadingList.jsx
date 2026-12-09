
import { Activity, Edit2, Trash2 } from 'lucide-react';
import { glucoseStatus } from '../utils/constants';

export default function ReadingList({ readings, onEdit, onDelete }) {
  if (!readings || readings.length === 0) {
    return (
      <div className="reading-empty">
        <div className="empty-illustration">
          <Activity size={23} />
        </div>
        <h3>No readings yet</h3>
        <p>Your saved glucose readings will appear here.</p>
      </div>
    );
  }

  return (
    <div className="reading-list">
      {readings.map((reading) => {
        const status = glucoseStatus(reading.value);

        return (
          <div className="reading-row" key={reading.id}>
            <div className={`reading-symbol ${status.key}`}>
              <span />
            </div>

            <div className="reading-details">
              <strong>{reading.slotLabel}</strong>
              <span>{reading.date}</span>
            </div>

            <div className="reading-value">
              <strong>{reading.value}</strong>
              <span>mg/dl</span>
            </div>

            <span className={`status-pill ${status.key}`}>
              {status.label}
            </span>

            <div className="reading-actions">
              <button
                type="button"
                className="icon-button"
                title="Edit reading"
                aria-label={`Edit ${reading.slotLabel} reading`}
                onClick={() => onEdit(reading)}
              >
                <Edit2 size={15} />
              </button>

              <button
                type="button"
                className="icon-button delete-icon"
                title="Delete reading"
                aria-label={`Delete ${reading.slotLabel} reading`}
                onClick={() => onDelete(reading)}
              >
                <Trash2 size={15} />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
