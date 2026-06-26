import React, { useEffect, useState } from 'react';
import { taskAPI } from '../services/api';
import { ListTodo, Hourglass, Loader2, CheckCircle2, TrendingUp } from 'lucide-react';

const CARDS = [
  { key: 'total',      label: 'Total Tasks', icon: ListTodo,     cls: 'blue',   showBar: false },
  { key: 'pending',    label: 'Pending',     icon: Hourglass,    cls: 'orange', showBar: true  },
  { key: 'inProgress', label: 'In Progress', icon: Loader2,      cls: 'violet', showBar: true  },
  { key: 'completed',  label: 'Completed',   icon: CheckCircle2, cls: 'green',  showBar: true  },
];

export default function Dashboard({ refreshTrigger }) {
  const [stats, setStats] = useState({ total: 0, pending: 0, inProgress: 0, completed: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const res = await taskAPI.getStats();
        if (res.data.success) setStats(res.data.data);
      } catch { /* handled globally */ }
      finally { setLoading(false); }
    })();
  }, [refreshTrigger]);

  const pct = (n) => (stats.total > 0 ? Math.round((n / stats.total) * 100) : 0);

  return (
    <section>
      <div className="stats-grid">
        {CARDS.map(({ key, label, icon: Icon, cls, showBar }) => (
          <div key={key} className={`stat-card ${cls}`}>
            {loading ? (
              <div className="stat-skeleton">
                <div className="skel-box" style={{ width: 44, height: 44, borderRadius: 12, marginBottom: 14 }} />
                <div className="skel-box" style={{ width: 80, height: 10, borderRadius: 6, marginBottom: 8 }} />
                <div className="skel-box" style={{ width: 48, height: 36, borderRadius: 8 }} />
              </div>
            ) : (
              <>
                <div className="stat-icon-box">
                  <Icon size={22} color="#fff" />
                </div>
                <div className="stat-label">{label}</div>
                <div className="stat-number">{stats[key]}</div>
                {showBar ? (
                  <>
                    <div className="stat-bar-wrap">
                      <div className="stat-bar-fill" style={{ width: `${pct(stats[key])}%` }} />
                    </div>
                    <div className="stat-bar-pct">{pct(stats[key])}% of total</div>
                  </>
                ) : (
                  <div className="stat-all-tasks">
                    <TrendingUp size={12} />
                    <span>All tasks</span>
                  </div>
                )}
              </>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
