import React, { useState } from 'react';
import { taskAPI } from '../services/api';
import toast from 'react-hot-toast';
import { Plus, X, Send } from 'lucide-react';

const STATUS_OPTIONS = ['Pending', 'In Progress', 'Completed'];
const PILL_CLASS = { Pending: 'active-pending', 'In Progress': 'active-inprogress', Completed: 'active-completed' };

export default function TaskForm({ onTaskCreated }) {
  const [open, setOpen]       = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm]       = useState({ title: '', description: '', status: 'Pending' });
  const [errors, setErrors]   = useState({});

  const set = (f, v) => { setForm(p => ({ ...p, [f]: v })); setErrors(p => ({ ...p, [f]: '' })); };

  const validate = () => {
    const e = {};
    if (!form.title.trim()) e.title = 'Title is required';
    else if (form.title.length > 100) e.title = 'Max 100 characters';
    if (form.description.length > 500) e.description = 'Max 500 characters';
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    try {
      setLoading(true);
      const res = await taskAPI.create({ title: form.title.trim(), description: form.description.trim(), status: form.status });
      if (res.data.success) {
        toast.success('Task created!');
        setForm({ title: '', description: '', status: 'Pending' });
        setErrors({});
        setOpen(false);
        onTaskCreated();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create task');
    } finally { setLoading(false); }
  };

  const handleClose = () => { setOpen(false); setForm({ title: '', description: '', status: 'Pending' }); setErrors({}); };

  if (!open) return (
    <div className="add-task-wrap">
      <button className="add-task-btn" onClick={() => setOpen(true)}>
        <Plus size={16} /> Add New Task
      </button>
    </div>
  );

  return (
    <div className="form-panel">
      <div className="form-header">
        <div className="form-header-left"><Plus size={15} /> Create New Task</div>
        <button className="form-close-btn" onClick={handleClose}><X size={14} /></button>
      </div>

      <form onSubmit={handleSubmit} noValidate className="form-body">

        {/* Title */}
        <div className="form-row">
          <div className="form-row-header">
            <label className="form-label">Task Title <span style={{color:'#ef4444'}}>*</span></label>
            <span className={`form-counter${form.title.length > 90 ? ' warn' : ''}`}>{form.title.length}/100</span>
          </div>
          <input className={`form-input${errors.title ? ' err' : ''}`}
            type="text" value={form.title} maxLength={100}
            placeholder="e.g., Complete Project Documentation"
            onChange={e => set('title', e.target.value)} />
          {errors.title && <div className="form-error">{errors.title}</div>}
        </div>

        {/* Description */}
        <div className="form-row">
          <div className="form-row-header">
            <label className="form-label">Description</label>
            <span className={`form-counter${form.description.length > 460 ? ' warn' : ''}`}>{form.description.length}/500</span>
          </div>
          <textarea className={`form-textarea${errors.description ? ' err' : ''}`}
            value={form.description} maxLength={500}
            placeholder="Add task details..."
            onChange={e => set('description', e.target.value)} />
          {errors.description && <div className="form-error">{errors.description}</div>}
        </div>

        {/* Status */}
        <div className="form-row">
          <label className="form-label">Initial Status</label>
          <div className="status-pills">
            {STATUS_OPTIONS.map(s => (
              <button key={s} type="button"
                className={`status-pill${form.status === s ? ` ${PILL_CLASS[s]}` : ''}`}
                onClick={() => set('status', s)}>
                {s}
              </button>
            ))}
          </div>
        </div>

        <hr className="form-divider" />

        <div className="form-actions">
          <button type="submit" className="btn-primary" disabled={loading}>
            <Send size={13} /> {loading ? 'Creating...' : 'Create Task'}
          </button>
          <button type="button" className="btn-secondary" onClick={handleClose}>Cancel</button>
        </div>
      </form>
    </div>
  );
}
