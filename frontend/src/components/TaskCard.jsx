import React, { useState } from 'react';
import { taskAPI } from '../services/api';
import toast from 'react-hot-toast';
import { Trash2, Pencil, CheckCircle2, Hourglass, Loader2, X, Save, Calendar } from 'lucide-react';

const STATUS = {
  Pending:      { dot: 'dot-pending',    badge: 'badge-pending',    pill: 'active-pending',    icon: Hourglass    },
  'In Progress':{ dot: 'dot-inprogress', badge: 'badge-inprogress', pill: 'active-inprogress', icon: Loader2      },
  Completed:    { dot: 'dot-completed',  badge: 'badge-completed',  pill: 'active-completed',  icon: CheckCircle2 },
};
const PILL_CLASS = { Pending: 'active-pending', 'In Progress': 'active-inprogress', Completed: 'active-completed' };

function fmt(iso) {
  return new Date(iso).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

export default function TaskCard({ task, onTaskUpdated, onTaskDeleted }) {
  const [editing,     setEditing]     = useState(false);
  const [saving,      setSaving]      = useState(false);
  const [deleting,    setDeleting]    = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [data, setData] = useState({ title: task.title, description: task.description || '', status: task.status });
  const [errors, setErrors] = useState({});

  const cfg = STATUS[task.status] || STATUS.Pending;
  const Icon = cfg.icon;

  const setF = (f, v) => { setData(p => ({ ...p, [f]: v })); setErrors(p => ({ ...p, [f]: '' })); };

  const validate = () => {
    const e = {};
    if (!data.title.trim()) e.title = 'Title is required';
    else if (data.title.length > 100) e.title = 'Max 100 characters';
    if (data.description.length > 500) e.description = 'Max 500 characters';
    return e;
  };

  const handleSave = async () => {
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    try {
      setSaving(true);
      const res = await taskAPI.update(task._id, { title: data.title.trim(), description: data.description.trim(), status: data.status });
      if (res.data.success) { toast.success('Task updated!'); setEditing(false); onTaskUpdated(); }
    } catch (err) { toast.error(err.response?.data?.message || 'Update failed'); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    try {
      setDeleting(true);
      const res = await taskAPI.delete(task._id);
      if (res.data.success) { toast.success('Task deleted!'); onTaskDeleted(); }
    } catch (err) { toast.error(err.response?.data?.message || 'Delete failed'); }
    finally { setDeleting(false); setShowConfirm(false); }
  };

  const cancelEdit = () => { setData({ title: task.title, description: task.description || '', status: task.status }); setErrors({}); setEditing(false); };

  /* ── VIEW ── */
  if (!editing) return (
    <div className="task-card">
      <div className="task-card-row">
        <span className={`task-dot ${cfg.dot}`} />
        <div className="task-info">
          <div className="task-title">{task.title}</div>
          {task.description && <div className="task-desc">{task.description}</div>}
        </div>
        <span className={`task-badge ${cfg.badge}`}>
          <Icon size={11} />{task.status}
        </span>
        <div className="task-meta">
          <span className="task-date"><Calendar size={11} />{fmt(task.createdAt)}</span>
          <button className="task-action-btn" onClick={() => setEditing(true)} title="Edit"><Pencil size={13} /></button>
          <button className="task-action-btn del" onClick={() => setShowConfirm(true)} title="Delete"><Trash2 size={13} /></button>
        </div>
      </div>
      {showConfirm && (
        <div className="delete-confirm">
          <p>Delete "<strong>{task.title}</strong>"? This cannot be undone.</p>
          <div className="delete-confirm-btns">
            <button className="btn-del-confirm" onClick={handleDelete} disabled={deleting}>
              {deleting ? 'Deleting…' : 'Yes, Delete'}
            </button>
            <button className="btn-del-cancel" onClick={() => setShowConfirm(false)}>Cancel</button>
          </div>
        </div>
      )}
    </div>
  );

  /* ── EDIT ── */
  return (
    <div className="task-edit-card">
      <div className="task-edit-header">
        <div className="task-edit-title-row"><Pencil size={12} /> Editing Task</div>
        <button className="task-edit-close" onClick={cancelEdit}><X size={13} /></button>
      </div>
      <div className="task-edit-body">

        <div className="form-row">
          <div className="form-row-header">
            <label className="form-label">Title <span style={{color:'#ef4444'}}>*</span></label>
            <span className={`form-counter${data.title.length > 90 ? ' warn' : ''}`}>{data.title.length}/100</span>
          </div>
          <input className={`form-input${errors.title ? ' err' : ''}`} type="text"
            value={data.title} maxLength={100} onChange={e => setF('title', e.target.value)} />
          {errors.title && <div className="form-error">{errors.title}</div>}
        </div>

        <div className="form-row">
          <div className="form-row-header">
            <label className="form-label">Description</label>
            <span className={`form-counter${data.description.length > 460 ? ' warn' : ''}`}>{data.description.length}/500</span>
          </div>
          <textarea className={`form-textarea${errors.description ? ' err' : ''}`}
            value={data.description} maxLength={500} onChange={e => setF('description', e.target.value)} />
          {errors.description && <div className="form-error">{errors.description}</div>}
        </div>

        <div className="form-row">
          <label className="form-label">Status</label>
          <div className="status-pills">
            {['Pending','In Progress','Completed'].map(s => (
              <button key={s} type="button"
                className={`status-pill${data.status === s ? ` ${PILL_CLASS[s]}` : ''}`}
                onClick={() => setF('status', s)}>{s}</button>
            ))}
          </div>
        </div>

        <div className="task-edit-actions">
          <button className="btn-primary" onClick={handleSave} disabled={saving}>
            <Save size={13} />{saving ? 'Saving…' : 'Save Changes'}
          </button>
          <button className="btn-secondary" onClick={cancelEdit}>Cancel</button>
        </div>
      </div>
    </div>
  );
}
