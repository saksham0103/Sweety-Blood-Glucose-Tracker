
import { useEffect, useState } from 'react';
import { Activity, CalendarDays, Plus, Save, X } from 'lucide-react';

import { api } from '../api';
import { MAX_VALUE, MIN_VALUE, SLOTS } from '../utils/constants';
import { todayLocal } from '../utils/dates';
import { validateReadingForm } from '../utils/validate';

export default function ReadingForm({
  selectedDate,
  takenSlots,
  editing,
  onSaved,
  onCancelEdit,
}) {
  const [date, setDate] = useState(selectedDate);
  const [slot, setSlot] = useState('morning');
  const [value, setValue] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const takenKey = takenSlots.join(',');

  useEffect(() => {
    setError('');

    if (editing) {
      setDate(editing.date);
      setSlot(editing.slot);
      setValue(String(editing.value));
    } else {
      setDate(selectedDate);

      const firstFree = SLOTS.find(
        (item) => !takenSlots.includes(item.value)
      );

      setSlot(firstFree ? firstFree.value : 'morning');
      setValue('');
    }
  }, [editing, selectedDate, takenKey]);

  async function handleSubmit(event) {
    event.preventDefault();

    const message = validateReadingForm({ date, slot, value });

    if (message) {
      setError(message);
      return;
    }

    setSaving(true);
    setError('');

    try {
      const body = {
        date,
        slot,
        value: Number(value),
      };

      const data = editing
        ? await api.updateReading(editing.id, body)
        : await api.createReading(body);

      setValue('');
      onSaved(data.reading);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="content-card reading-form-card" id="readings">
      <div className="card-heading">
        <div>
          <span className="section-kicker">DAILY TRACKING</span>
          <h2>{editing ? 'Update reading' : 'Add a reading'}</h2>
          <p>Record your glucose level for the day.</p>
        </div>

        <div className="form-heading-icon">
          <Activity size={22} />
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate>
        <label className="field-label">
          <span>Date</span>
          <div className="input-with-icon">
            <CalendarDays size={17} />
            <input
              type="date"
              value={date}
              max={todayLocal()}
              onChange={(event) => setDate(event.target.value)}
            />
          </div>
        </label>

        <label className="field-label">
          <span>Time slot</span>
          <select
            value={slot}
            onChange={(event) => setSlot(event.target.value)}
          >
            {SLOTS.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </label>

        <label className="field-label">
          <span>Blood glucose level</span>
          <div className="glucose-input-wrap">
            <input
              type="number"
              min={MIN_VALUE}
              max={MAX_VALUE}
              step="1"
              inputMode="numeric"
              placeholder="Enter your reading"
              value={value}
              onChange={(event) => setValue(event.target.value)}
            />
            <span>mg/dL</span>
          </div>
          <small className="field-hint">
            Accepted input: {MIN_VALUE}–{MAX_VALUE} mg/dL
          </small>
        </label>

        {error && (
          <div className="form-error" role="alert">
            {error}
          </div>
        )}

        <div className="form-actions">
          <button
            type="submit"
            className="primary-button form-submit"
            disabled={saving}
          >
            {saving ? (
              'Saving...'
            ) : editing ? (
              <>
                <Save size={17} /> Save changes
              </>
            ) : (
              <>
                <Plus size={18} /> Add reading
              </>
            )}
          </button>

          {editing && (
            <button
              type="button"
              className="secondary-button"
              onClick={onCancelEdit}
              disabled={saving}
            >
              <X size={17} />
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="form-footer">
        <Activity size={15} />
        You can record up to four readings per day.
      </div>
    </section>
  );
}
