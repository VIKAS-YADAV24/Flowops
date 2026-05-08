// src/pages/DashboardPage.tsx
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { WorkflowCard, StatCard, StatusBadge } from '../components/WorkflowCard';

export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [workflows, setWorkflows] = useState<any[]>([]);
  const [tasks, setTasks] = useState<any[]>([]);
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.getWorkflows(), api.getTasks(), api.getAnalytics()])
      .then(([wf, tk, an]) => { setWorkflows(wf); setTasks(tk); setAnalytics(an); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const recentWorkflows = [...workflows]
    .sort((a, b) => new Date(b.updatedAt || b.createdAt).getTime() - new Date(a.updatedAt || a.createdAt).getTime())
    .slice(0, 4);

  const myTasks = tasks.filter(t => t.status !== 'COMPLETED').slice(0, 5);

  const canManage = user?.role === 'ADMIN' || user?.role === 'MANAGER';

  const handleStatusChange = async (id: number, status: string) => {
    try {
      await api.updateWorkflowStatus(id, status);
      const updated = await api.getWorkflows();
      setWorkflows(updated);
    } catch (e) { console.error(e); }
  };

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh' }}>
      <div className="spinner" />
    </div>
  );

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="fade-in">
      {/* Header */}
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.85rem', marginBottom: '0.3rem' }}>
          {greeting}, {user?.fullName?.split(' ')[0] || user?.username} 👋
        </h1>
        <p style={{ color: 'var(--text-secondary)' }}>
          Here's what's happening across your workflows today.
        </p>
      </div>

      {/* Stats row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
        <StatCard label="Total Workflows" value={analytics?.totalWorkflows || 0}
          icon="◈" color="var(--accent)" sub={`${analytics?.activeWorkflows || 0} active`} />
        <StatCard label="Completed" value={analytics?.completedWorkflows || 0}
          icon="✓" color="#4ade80" sub="workflows done" />
        <StatCard label="Pending Approval" value={analytics?.pendingApproval || 0}
          icon="◉" color="#f5c842" sub="awaiting review" />
        <StatCard label="My Tasks" value={myTasks.length}
          icon="◻" color="var(--accent2)" sub="open tasks" />
        {analytics?.completionRate > 0 && (
          <StatCard label="Completion Rate"
            value={`${Math.round(analytics.completionRate)}%`}
            icon="◎" color="var(--accent3)" sub="overall tasks" />
        )}
      </div>

      {/* Two columns */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: '1.5rem' }}>
        {/* Recent Workflows */}
        <div>
          <div className="section-header">
            <h2 className="section-title">Recent Workflows</h2>
            <button className="btn btn-ghost btn-sm" onClick={() => navigate('/workflows')}>
              View all →
            </button>
          </div>
          {recentWorkflows.length === 0 ? (
            <div className="empty-state card">
              <div className="empty-state-icon">◈</div>
              <div><strong>No workflows yet</strong></div>
              <p style={{ fontSize: '0.88rem' }}>Create your first workflow to get started</p>
              <button className="btn btn-primary" onClick={() => navigate('/workflows')}>Create Workflow</button>
            </div>
          ) : (
            <div style={{ display: 'grid', gap: '1rem' }}>
              {recentWorkflows.map(w => (
                <WorkflowCard key={w.id} workflow={w}
                  canManage={canManage} onStatusChange={handleStatusChange} />
              ))}
            </div>
          )}
        </div>

        {/* Right column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* My Tasks */}
          <div>
            <div className="section-header">
              <h2 className="section-title" style={{ fontSize: '1.1rem' }}>My Open Tasks</h2>
              <button className="btn btn-ghost btn-sm" onClick={() => navigate('/tasks')}>All →</button>
            </div>
            <div className="card" style={{ padding: '0.5rem' }}>
              {myTasks.length === 0 ? (
                <div className="empty-state" style={{ padding: '1.5rem' }}>
                  <span style={{ fontSize: '2rem' }}>✓</span>
                  <span style={{ fontSize: '0.9rem' }}>All caught up!</span>
                </div>
              ) : myTasks.map(t => (
                <div key={t.id} style={{
                  display: 'flex', alignItems: 'flex-start', gap: '0.75rem',
                  padding: '0.75rem 0.75rem', borderRadius: 'var(--radius-sm)',
                  transition: 'background 0.15s',
                }}
                  onMouseEnter={e => (e.currentTarget.style.background = 'var(--bg-hover)')}
                  onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
                  <div style={{
                    width: 8, height: 8, borderRadius: '50%', marginTop: 6, flexShrink: 0,
                    background: t.priority === 'HIGH' || t.priority === 'CRITICAL' ? '#fb923c' :
                      t.priority === 'MEDIUM' ? '#f5c842' : '#4ade80',
                  }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: '0.88rem', fontWeight: 500, overflow: 'hidden',
                      textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{t.title}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 2 }}>
                      {t.workflowName}
                      {t.dueDate && ` · ${new Date(t.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`}
                    </div>
                  </div>
                  <span style={{
                    fontSize: '0.7rem', padding: '0.15rem 0.5rem', borderRadius: 100,
                    background: t.status === 'IN_PROGRESS' ? 'rgba(0,212,170,0.12)' : 'var(--bg-hover)',
                    color: t.status === 'IN_PROGRESS' ? 'var(--accent3)' : 'var(--text-muted)',
                    fontWeight: 600, whiteSpace: 'nowrap',
                  }}>{t.status.replace('_', ' ')}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Quick actions */}
          {canManage && (
            <div>
              <h2 className="section-title" style={{ fontSize: '1.1rem', marginBottom: '0.75rem' }}>Quick Actions</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {[
                  { label: 'New Workflow', icon: '+', action: () => navigate('/workflows'), color: 'var(--accent)' },
                  { label: 'View Analytics', icon: '◎', action: () => navigate('/analytics'), color: 'var(--accent3)' },
                  { label: 'All Notifications', icon: '◉', action: () => navigate('/notifications'), color: 'var(--accent2)' },
                ].map(({ label, icon, action, color }) => (
                  <button key={label} className="btn btn-ghost" onClick={action}
                    style={{ justifyContent: 'flex-start', gap: '0.75rem', padding: '0.75rem 1rem' }}>
                    <span style={{ color, fontSize: '1.1rem' }}>{icon}</span>
                    {label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
