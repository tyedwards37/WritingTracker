import { useState } from 'react';
import { toDateString } from '../utils/dateHelpers';
import { unitForGoalType } from '../utils/progressCalculations';
import * as api from '../services/draftstreakAPI';

const MOODS = ['', 'focused', 'tired', 'inspired', 'stuck', 'productive', 'peaceful'];

export default function LogForm({ log, projects, defaults = {}, onClose, onSaved }) {
  const defaultProject = projects.find((p) => p.id === defaults.projectId) || projects[0];

  const [form, setForm] = useState(() => {
    if (log) {
      return {
        projectId: log.projectId,
        date: log.date,
        amount: log.amount ?? '',
        unit: log.unit || '',
        timeSpentMinutes: log.timeSpentMinutes ?? '',
        note: log.note || '',
        mood: log.mood || '',
      };
    }
    const unit = defaultProject
      ? unitForGoalType(defaultProject.goalType)
      : 'words';
    return {
      projectId: defaults.projectId || defaultProject?.id || '',
      date: defaults.date || toDateString(),
      amount: '',
      unit,
      timeSpentMinutes: '',
      note: '',
      mood: '',
    };
  });
  const [error, setError] = useState('');

  function update(field, value) {
    setForm((f) => {
      const next = { ...f, [field]: value };
      if (field === 'projectId') {
        const p = projects.find((x) => x.id === value);
        if (p) next.unit = unitForGoalType(p.goalType);
      }
      return next;
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.projectId) {
      setError('Select a project.');
      return;
    }
    const amount = Number(form.amount);
    if (Number.isNaN(amount) || amount < 0) {
      setError('Amount must be zero or greater.');
      return;
    }

    const payload = {
      projectId: form.projectId,
      date: form.date,
      amount,
      unit: form.unit,
      timeSpentMinutes: Number(form.timeSpentMinutes) || 0,
      note: form.note.trim(),
      mood: form.mood,
    };

    if (log?.id) {
      await api.updateLog(log.id, payload);
    } else {
      await api.createLog(payload);
    }
    onSaved();
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h2>{log ? 'Edit writing log' : 'Log writing progress'}</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Project *</label>
            <select
              value={form.projectId}
              onChange={(e) => update('projectId', e.target.value)}
            >
              <option value="">Select…</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title}
                </option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Date</label>
            <input
              type="date"
              value={form.date}
              onChange={(e) => update('date', e.target.value)}
            />
          </div>
          <div className="form-group">
            <label>Amount</label>
            <input
              type="number"
              min="0"
              value={form.amount}
              onChange={(e) => update('amount', e.target.value)}
            />
          </div>
          <div className="form-group">
            <label>Unit</label>
            <input
              value={form.unit}
              onChange={(e) => update('unit', e.target.value)}
              placeholder="words, pages, hours…"
            />
          </div>
          <div className="form-group">
            <label>Time spent (minutes)</label>
            <input
              type="number"
              min="0"
              value={form.timeSpentMinutes}
              onChange={(e) => update('timeSpentMinutes', e.target.value)}
            />
          </div>
          <div className="form-group">
            <label>Mood</label>
            <select value={form.mood} onChange={(e) => update('mood', e.target.value)}>
              {MOODS.map((m) => (
                <option key={m || 'none'} value={m}>
                  {m || '—'}
                </option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Note</label>
            <textarea
              rows={3}
              value={form.note}
              onChange={(e) => update('note', e.target.value)}
            />
          </div>
          {error && <p className="form-error">{error}</p>}
          <div className="btn-group">
            <button type="submit" className="btn btn-primary">
              Save
            </button>
            <button type="button" className="btn" onClick={onClose}>
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
