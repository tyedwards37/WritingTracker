import { useState } from 'react';
import * as api from '../services/draftstreakAPI';

const PROJECT_TYPES = [
  'novel',
  'screenplay',
  'poetry',
  'short story',
  'audio drama',
  'game script',
  'essay',
  'other',
];

const GOAL_TYPES = ['words', 'pages', 'scenes', 'chapters', 'hours', 'flexible'];

const STATUSES = [
  'planning',
  'drafting',
  'revising',
  'complete',
  'submitted',
  'published',
];

const empty = {
  title: '',
  description: '',
  projectType: 'novel',
  goalType: 'words',
  targetAmount: '',
  deadline: '',
  status: 'drafting',
  motivationalNote: '',
};

export default function ProjectForm({ project, onClose, onSaved }) {
  const [form, setForm] = useState(() =>
    project
      ? {
          title: project.title || '',
          description: project.description || '',
          projectType: project.projectType || 'novel',
          goalType: project.goalType || 'words',
          targetAmount: project.targetAmount ?? '',
          deadline: project.deadline || '',
          status: project.status || 'drafting',
          motivationalNote: project.motivationalNote || '',
        }
      : { ...empty }
  );
  const [error, setError] = useState('');

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.title.trim()) {
      setError('Title is required.');
      return;
    }
    const isFlexible = form.goalType === 'flexible';
    const target = Number(form.targetAmount);
    if (!isFlexible && (!target || target <= 0)) {
      setError('Target amount must be a positive number (unless goal is flexible).');
      return;
    }

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      projectType: form.projectType,
      goalType: form.goalType,
      targetAmount: isFlexible ? 0 : target,
      deadline: form.deadline || null,
      status: form.status,
      motivationalNote: form.motivationalNote.trim(),
    };

    if (project?.id) {
      await api.updateProject(project.id, payload);
    } else {
      await api.createProject(payload);
    }
    onSaved();
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h2>{project ? 'Edit project' : 'New project'}</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Title *</label>
            <input
              value={form.title}
              onChange={(e) => update('title', e.target.value)}
              placeholder="My novel"
            />
          </div>
          <div className="form-group">
            <label>Description</label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => update('description', e.target.value)}
            />
          </div>
          <div className="form-group">
            <label>Project type</label>
            <select
              value={form.projectType}
              onChange={(e) => update('projectType', e.target.value)}
            >
              {PROJECT_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Goal type</label>
            <select
              value={form.goalType}
              onChange={(e) => update('goalType', e.target.value)}
            >
              {GOAL_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          {form.goalType !== 'flexible' && (
            <div className="form-group">
              <label>Target amount *</label>
              <input
                type="number"
                min="1"
                value={form.targetAmount}
                onChange={(e) => update('targetAmount', e.target.value)}
              />
            </div>
          )}
          <div className="form-group">
            <label>Deadline</label>
            <input
              type="date"
              value={form.deadline}
              onChange={(e) => update('deadline', e.target.value)}
            />
          </div>
          <div className="form-group">
            <label>Status</label>
            <select
              value={form.status}
              onChange={(e) => update('status', e.target.value)}
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Motivational note</label>
            <textarea
              rows={2}
              value={form.motivationalNote}
              onChange={(e) => update('motivationalNote', e.target.value)}
              placeholder="Why this project matters to you"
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
