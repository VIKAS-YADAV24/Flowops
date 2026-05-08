// src/pages/AnalyticsPage.tsx
import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { StatCard } from '../components/WorkflowCard';

const BAR_COLORS = ['#6c63ff', '#ff6b9d', '#00d4aa', '#f5c842', '#fb923c', '#ff6b6b', '#4ade80', '#888'];

function BarChart({ data, title }: { data: { label: string; value: number; color?: string }[]; title: string }) {
  const max = Math.max(...data.map(d => d.value), 1);
  return (
    <div className="card">
      <h3 style={{ marginBottom: '1.25rem', fontSize: '1rem', fontFamily: 'Syne' }}>{title}</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        {data.map((d, i) => (
          <div key={d.label}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.3rem' }}>
              <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{d.label}</span>
              <span style={{ fontSize: '0.82rem', fontWeight: 700 }}>{d.value}</span>
            </div>
            <div style={{ height: 8, background: 'var(--bg-hover)', borderRadius: 4, overflow: 'hidden' }}>
              <div style={{
                height: '100%', width: `${(d.value / max) * 100}%`,
                background: d.color || BAR_COLORS[i % BAR_COLORS.length],
                borderRadius: 4, transition: 'width 0.8s ease',
              }} />
            </div>
          </div>
        ))}
        {data.length === 0 && <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>No data</div>}
      </div>
    </div>
  );
}

function DonutChart({ data, title }: { data: { label: string; value: number; color: string }[]; title: string }) {
  const total = data.reduce((sum, d) => sum + d.value, 0) || 1;
  let cumulative = 0;
  const size = 160, cx = 80, cy = 80, r = 60, stroke = 18;
  const circ = 2 * Math.PI * r;

  return (
    <div className="card">
      <h3 style={{ marginBottom: '1.25rem', fontSize: '1rem', fontFamily: 'Syne' }}>{title}</h3>
      <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
        <svg width={size} height={size} style={{ flexShrink: 0 }}>
          {data.filter(d => d.value > 0).map((d, i) => {
            const dash = circ * (d.value / total);
            const offset = circ * (1 - cumulative / total);
            cumulative += d.value;
            return (
              <circle key={d.label} cx={cx} cy={cy} r={r}
                fill="none" stroke={d.color} strokeWidth={stroke}
                strokeDasharray={`${dash} ${circ}`}
                strokeDashoffset={offset}
                transform={`rotate(-90 ${cx} ${cy})`}
                style={{ transition: 'stroke-dasharray 0.8s ease' }}
              />
            );
          })}
          <text x={cx} y={cy - 6} textAnchor="middle" fill="var(--text-primary)"
            style={{ fontSize: 22, fontWeight: 800, fontFamily: 'Syne' }}>{total}</text>
          <text x={cx} y={cy + 14} textAnchor="middle" fill="var(--text-muted)"
            style={{ fontSize: 11 }}>total</text>
        </svg>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', flex: 1 }}>
          {data.filter(d => d.value > 0).map(d => (
            <div key={d.label} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <div style={{ width: 10, height: 10, borderRadius: '50%', background: d.color, flexShrink: 0 }} />
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{d.label}</span>
              </div>
              <span style={{ fontSize: '0.82rem', fontWeight: 700 }}>{d.value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ActivityHeatmap({ workflows }: { workflows: any[] }) {
  const now = new Date();
  const weeks = 12;
  const days: Record<string, number> = {};

  workflows.forEach(w => {
    if (w.createdAt) {
      const d = w.createdAt.substring(0, 10);
      days[d] = (days[d] || 0) + 1;
    }
  });

  const cells: { date: string; count: number }[] = [];
  for (let i = weeks * 7 - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const key = d.toISOString().substring(0, 10);
    cells.push({ date: key, count: days[key] || 0 });
  }

  const max = Math.max(...cells.map(c => c.count), 1);

  return (
    <div className="card">
      <h3 style={{ marginBottom: '1.25rem', fontSize: '1rem', fontFamily: 'Syne' }}>Workflow Creation Activity (12 weeks)</h3>
      <div style={{ display: 'flex', gap: 3, flexWrap: 'wrap' }}>
        {cells.map((c, i) => (
          <div key={i} className="tooltip" style={{ width: 14, height: 14, borderRadius: 3, cursor: 'default',
            background: c.count === 0 ? 'var(--bg-hover)' :
              `rgba(108,99,255,${0.2 + (c.count / max) * 0.8})`,
          }}>
            <span className="tooltip-text">{c.date}: {c.count}</span>
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', gap: '0.4rem', marginTop: '0.75rem', alignItems: 'center' }}>
        <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Less</span>
        {[0, 0.25, 0.5, 0.75, 1].map((o, i) => (
          <div key={i} style={{ width: 12, height: 12, borderRadius: 2,
            background: o === 0 ? 'var(--bg-hover)' : `rgba(108,99,255,${0.2 + o * 0.8})` }} />
        ))}
        <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>More</span>
      </div>
    </div>
  );
}

export default function AnalyticsPage() {
  const [analytics, setAnalytics] = useState<any>(null);
  const [workflows, setWorkflows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.getAnalytics(), api.getWorkflows()])
      .then(([an, wf]) => { setAnalytics(an); setWorkflows(wf); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}><div className="spinner" /></div>
  );

  const wfStatusColors: Record<string, string> = {
    DRAFT: '#5a5a7a', ACTIVE: '#6c63ff', IN_PROGRESS: '#00d4aa',
    PENDING_APPROVAL: '#f5c842', COMPLETED: '#4ade80', REJECTED: '#ff6b6b',
    CANCELLED: '#888', ON_HOLD: '#fb923c',
  };
  const taskStatusColors: Record<string, string> = {
    TODO: '#5a5a7a', IN_PROGRESS: '#6c63ff', IN_REVIEW: '#f5c842',
    COMPLETED: '#4ade80', BLOCKED: '#ff6b6b', CANCELLED: '#888',
  };

  const wfDonut = (analytics?.workflowsByStatus || []).map((s: any) => ({
    label: s.status.replace('_', ' '), value: s.count,
    color: wfStatusColors[s.status] || '#888',
  }));
  const taskDonut = (analytics?.tasksByStatus || []).map((s: any) => ({
    label: s.status.replace('_', ' '), value: s.count,
    color: taskStatusColors[s.status] || '#888',
  }));

  const catCounts: Record<string, number> = {};
  workflows.forEach(w => { if (w.category) catCounts[w.category] = (catCounts[w.category] || 0) + 1; });
  const catData = Object.entries(catCounts).map(([label, value], i) => ({ label, value, color: BAR_COLORS[i % BAR_COLORS.length] }));

  const prioCounts: Record<string, number> = { LOW: 0, MEDIUM: 0, HIGH: 0, CRITICAL: 0 };
  workflows.forEach(w => { if (w.priority) prioCounts[w.priority] = (prioCounts[w.priority] || 0) + 1; });
  const prioData = Object.entries(prioCounts).filter(([, v]) => v > 0)
    .map(([label, value]) => ({
      label, value,
      color: label === 'LOW' ? '#4ade80' : label === 'MEDIUM' ? '#f5c842' : label === 'HIGH' ? '#fb923c' : '#ff6b6b',
    }));

  return (
    <div className="fade-in">
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.7rem', marginBottom: '0.2rem' }}>Analytics</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Performance overview across all workflows and tasks</p>
      </div>

      {/* KPIs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
        <StatCard label="Total Workflows" value={analytics?.totalWorkflows || 0} icon="◈" color="var(--accent)" />
        <StatCard label="Active" value={analytics?.activeWorkflows || 0} icon="⬡" color="#00d4aa" />
        <StatCard label="Completed" value={analytics?.completedWorkflows || 0} icon="✓" color="#4ade80" />
        <StatCard label="Pending Approval" value={analytics?.pendingApproval || 0} icon="◉" color="#f5c842" />
        <StatCard label="Total Tasks" value={analytics?.totalTasks || 0} icon="◻" color="var(--accent2)" />
        <StatCard label="Overdue Tasks" value={analytics?.overdueTasks || 0} icon="⚠" color="#ff6b6b" />
      </div>

      {/* Completion rate banner */}
      {analytics?.completionRate > 0 && (
        <div className="card" style={{ marginBottom: '1.5rem', background: 'linear-gradient(135deg, var(--accent-soft), rgba(255,107,157,0.08))', border: '1px solid var(--accent-glow)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 600 }}>Overall Task Completion Rate</div>
              <div style={{ fontSize: '2.5rem', fontFamily: 'Syne', fontWeight: 800, color: 'var(--accent)', lineHeight: 1.2 }}>
                {Math.round(analytics.completionRate)}%
              </div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                {analytics.completedTasks} of {analytics.totalTasks} tasks completed
              </div>
            </div>
            <div style={{ position: 'relative', width: 100, height: 100 }}>
              <svg width={100} height={100} style={{ transform: 'rotate(-90deg)' }}>
                <circle cx={50} cy={50} r={40} fill="none" stroke="var(--bg-hover)" strokeWidth={10} />
                <circle cx={50} cy={50} r={40} fill="none" strokeWidth={10}
                  stroke="url(#prog)" strokeLinecap="round"
                  strokeDasharray={`${2 * Math.PI * 40 * analytics.completionRate / 100} ${2 * Math.PI * 40}`} />
                <defs>
                  <linearGradient id="prog" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#6c63ff" />
                    <stop offset="100%" stopColor="#ff6b9d" />
                  </linearGradient>
                </defs>
              </svg>
            </div>
          </div>
        </div>
      )}

      {/* Charts row 1 */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
        <DonutChart data={wfDonut} title="Workflows by Status" />
        <DonutChart data={taskDonut} title="Tasks by Status" />
      </div>

      {/* Charts row 2 */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
        {catData.length > 0 && <BarChart data={catData} title="Workflows by Category" />}
        {prioData.length > 0 && <BarChart data={prioData} title="Workflows by Priority" />}
      </div>

      {/* Heatmap */}
      <ActivityHeatmap workflows={workflows} />
    </div>
  );
}
