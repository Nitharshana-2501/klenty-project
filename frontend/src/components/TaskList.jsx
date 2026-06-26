import React, { useEffect, useState } from 'react';
import { taskAPI } from '../services/api';
import TaskCard from './TaskCard';
import { Search, SlidersHorizontal, ArrowDownUp, ListChecks, Plus } from 'lucide-react';

export default function TaskList({ refreshTrigger, onTaskChanged }) {
  const [tasks, setTasks]               = useState([]);
  const [loading, setLoading]           = useState(true);
  const [search, setSearch]             = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortOrder, setSortOrder]       = useState('newest');

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const res = await taskAPI.getAll({
          search: search || undefined,
          status: statusFilter === 'All' ? undefined : statusFilter,
          sort: sortOrder,
        });
        if (res.data.success) setTasks(res.data.data);
      } catch { /* handled globally */ }
      finally { setLoading(false); }
    })();
  }, [refreshTrigger, search, statusFilter, sortOrder]);

  const onChanged = () => { if (onTaskChanged) onTaskChanged(); };

  return (
    <section>

      {/* Header */}
      <div className="section-header">
        <div className="section-title">
          <div className="section-icon">
            <ListChecks size={15} color="#7c3aed" />
          </div>
          Task List
        </div>
        {!loading && (
          <span className="task-count-badge">
            {tasks.length} {tasks.length === 1 ? 'task' : 'tasks'} found
          </span>
        )}
      </div>

      {/* Filter card */}
      <div className="filter-card">
        <div className="filter-row">
          <div className="filter-input-wrap">
            <span className="filter-icon"><Search size={14} /></span>
            <input className="filter-input" type="text"
              placeholder="Search by title or description..."
              value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <div className="filter-input-wrap">
            <span className="filter-icon"><SlidersHorizontal size={14} /></span>
            <select className="filter-select" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
              <option value="All">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
            </select>
          </div>
          <div className="filter-input-wrap">
            <span className="filter-icon"><ArrowDownUp size={14} /></span>
            <select className="filter-select" value={sortOrder} onChange={e => setSortOrder(e.target.value)}>
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
            </select>
          </div>
        </div>

        {(search || statusFilter !== 'All') && (
          <div className="chip-row">
            <span className="chip-label">Filters:</span>
            {search && <span className="chip">"{search}"<button onClick={() => setSearch('')}>×</button></span>}
            {statusFilter !== 'All' && <span className="chip">{statusFilter}<button onClick={() => setStatusFilter('All')}>×</button></span>}
          </div>
        )}
      </div>

      {/* Results */}
      {loading ? (
        <div className="task-list">
          {[1,2,3].map(i => <div key={i} className="skeleton-card" />)}
        </div>
      ) : tasks.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon-box">
            <ListChecks size={28} color="#7c3aed" />
          </div>
          <div className="empty-title">No tasks found</div>
          <div className="empty-sub">
            {search || statusFilter !== 'All'
              ? 'Try adjusting your search or filters'
              : 'Create your first task to get started'}
          </div>
          {!search && statusFilter === 'All' && (
            <button className="add-task-btn" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
              <Plus size={15} /> Create Task
            </button>
          )}
        </div>
      ) : (
        <div className="task-list">
          {tasks.map(task => (
            <TaskCard key={task._id} task={task} onTaskUpdated={onChanged} onTaskDeleted={onChanged} />
          ))}
        </div>
      )}
    </section>
  );
}
