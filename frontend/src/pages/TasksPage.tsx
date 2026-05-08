// src/pages/TasksPage.tsx
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

const TASK_STATUS_STYLE: Record<string, { bg: string; color: string }> = {
  TODO:        { bg: 'rgba(90,90,122,0.15)',  color: '#5a5a7a' },
  IN_PROGRESS: { bg: 'rgba(108,99,255,0.15)', color: '#6c63ff' },
  IN_REVIEW:   { bg: 'rgba(245,200,66,0.15)', color: '#f5c842' },
  COMPLETED:   { bg: 'rgba(74,222,128,0.15)', color: '#4ade80' },
  BLOCKED:     { bg: 'rgba(255,107,107,0.15)',color: '#ff6b6b' },
  CANCELLED:   { bg: 'rgba(136,136,136,0.15)',color: '#888' },
};

const KANBAN_COLS = [
  { key: 'TODO',        label: 'To Do',      accent: '#5a5a7a' },
  { key: 'IN_PROGRESS', label: 'In Progress', accent: '#6c63ff' },
  { key: 'IN_REVIEW',   label: 'In Review',  accent: '#f5c842' },
  { key: 'COMPLETED',   label: 'Completed',  accent: '#4ade80' },
];

export default function TasksPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<'kanban' | 'list'>('kanban');
  const [filterStatus, setFilterStatus] = useState('ALL');

  const load = async () => {
    setLoading(true);
    try { setTasks(await api.getTasks()); }
    catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleStatusChange = async (id: number, status: string) => {
    try { await api.updateTaskStatus(id, status); load(); } catch (e) { console.error(e); }
  };

  const filtered = filterStatus === 'ALL' ? tasks : tasks.filter(t => t.status === filterStatus);

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}>
      <div className="spinner" />
    </div>
  );

  return (
    <div className="fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.7rem', marginBottom: '0.2rem' }}>
            {user?.role === 'ADMIN' || user?.role === 'MANAGER' ? 'All Tasks' : 'My Tasks'}
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{tasks.length} total tasks</p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          {(['kanban', 'list'] as const).map(v => (
            <button key={v} className={`btn ${view === v ? 'btn-primary' : 'btn-ghost'} btn-sm`}
              onClick={() => setView(v)} style={{ textTransform: 'capitalize' }}>
              {v === 'kanban' ? '⊞ Board' : '≡ List'}
            </button>
          ))}
        </div>
      </div>

      {/* Summary stats */}
      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        {KANBAN_COLS.map(col => {
          const count = tasks.filter(t => t.status === col.key).length;
          return (
            <div key={col.key} style={{
              background: 'var(--bg-card)', border: '1px solid var(--border)',
              borderRadius: 'var(--radius-md)', padding: '0.6rem 1.1rem',
              display: 'flex', alignItems: 'center', gap: '0.6rem',
            }}>
              <div style={{ width: 10, height: 10, borderRadius: '50%', background: col.accent }} />
              <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{col.label}</span>
              <span style={{ fontSize: '0.95rem', fontWeight: 700, color: col.accent }}>{count}</span>
            </div>
          );
        })}
        {tasks.filter(t => t.dueDate && new Date(t.dueDate) < new Date() && t.status !== 'COMPLETED').length > 0 && (
          <div style={{
            background: 'rgba(255,107,107,0.08)', border: '1px solid rgba(255,107,107,0.2)',
            borderRadius: 'var(--radius-md)', padding: '0.6rem 1.1rem',
            display: 'flex', alignItems: 'center', gap: '0.6rem',
          }}>
            <span style={{ fontSize: '0.85rem', color: '#ff6b6b' }}>⚠ Overdue</span>
            <span style={{ fontSize: '0.95rem', fontWeight: 700, color: '#ff6b6b' }}>
              {tasks.filter(t => t.dueDate && new Date(t.dueDate) < new Date() && t.status !== 'COMPLETED').length}
            </span>
          </div>
        )}
      </div>

      {view === 'kanban' ? (
        /* Kanban board */
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', alignItems: 'start', overflowX: 'auto' }}>
          {KANBAN_COLS.map(col => {
            const colTasks = tasks.filter(t => t.status === col.key);
            return (
              <div key={col.key} style={{
                background: 'var(--bg-card)', border: '1px solid var(--border)',
                borderRadius: 'var(--radius-lg)', overflow: 'hidden', minWidth: 220,
              }}>
                <div style={{
                  padding: '0.85rem 1rem', borderBottom: '1px solid var(--border)',
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  background: `${col.accent}0d`,
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <div style={{ width: 8, height: 8, borderRadius: '50%', background: col.accent }} />
                    <span style={{ fontWeight: 700, fontSize: '0.88rem', fontFamily: 'Syne' }}>{col.label}</span>
                  </div>
                  <span style={{
                    background: col.accent + '22', color: col.accent,
                    borderRadius: 100, padding: '0.1rem 0.5rem', fontSize: '0.78rem', fontWeight: 700,
                  }}>{colTasks.length}</span>
                </div>
                <div style={{ padding: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.5rem', minHeight: 120 }}>
                  {colTasks.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '1rem', color: 'var(--text-muted)', fontSize: '0.82rem' }}>
                      No tasks
                    </div>
                  ) : colTasks.map(t => (
                    <div key={t.id} style={{
                      background: 'var(--bg-elevated)', border: '1px solid var(--border)',
                      borderRadius: 'var(--radius-sm)', padding: '0.75rem', cursor: 'pointer',
                      transition: 'all 0.15s', borderLeft: `3px solid ${
                        t.priority === 'CRITICAL' ? '#ff6b6b' : t.priority === 'HIGH' ? '#fb923c' :
                        t.priority === 'MEDIUM' ? '#f5c842' : '#4ade80'}`,
                    }}
                      onMouseEnter={e => { e.currentTarget.style.borderColor = col.accent; e.currentTarget.style.transform = 'translateY(-1px)'; }}
                      onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.transform = 'none'; }}>
                      <div style={{ fontSize: '0.88rem', fontWeight: 500, marginBottom: '0.4rem', lineHeight: 1.4 }}>{t.title}</div>
                      {t.workflowName && (
                        <div style={{ fontSize: '0.72rem', marginBottom: '0.4rem',
                          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                          cursor: 'pointer', color: 'var(--accent)' }}
                          onClick={() => navigate(`/workflows/${t.workflowId}`)}>
                          ◈ {t.workflowName}
                        </div>
                      )}
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.5rem' }}>
                        {t.assigneeInitials && (
                          <div className="avatar" style={{ width: 22, height: 22, fontSize: '0.62rem' }} title={t.assigneeName}>
                            {t.assigneeInitials}
                          </div>
                        )}
                        {t.dueDate && (
                          <span style={{
                            fontSize: '0.7rem',
                            color: new Date(t.dueDate) < new Date() ? '#ff6b6b' : 'var(--text-muted)',
                          }}>
                            {new Date(t.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                          </span>
                        )}
                      </div>
                      {col.key !== 'COMPLETED' && (
                        <select value={t.status} onChange={e => { e.stopPropagation(); handleStatusChange(t.id, e.target.value); }}
                          onClick={e => e.stopPropagation()}
                          style={{
                            width: '100%', marginTop: '0.5rem',
                            background: 'var(--bg-card)', border: '1px solid var(--border)',
                            color: 'var(--text-secondary)', borderRadius: 'var(--radius-sm)',
                            padding: '0.25rem 0.4rem', fontSize: '0.72rem', cursor: 'pointer',
                          }}>
                          {['TODO', 'IN_PROGRESS', 'IN_REVIEW', 'COMPLETED', 'BLOCKED'].map(s =>
                            <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
                        </select>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* List view */
        <div>
          <div style={{ display: 'flex', gap: '0.4rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
            {['ALL', 'TODO', 'IN_PROGRESS', 'IN_REVIEW', 'COMPLETED', 'BLOCKED'].map(s => (
              <button key={s} onClick={() => setFilterStatus(s)} style={{
                padding: '0.3rem 0.75rem', borderRadius: 100, border: '1px solid',
                fontSize: '0.78rem', fontWeight: 600, cursor: 'pointer',
                background: filterStatus === s ? 'var(--accent)' : 'transparent',
                color: filterStatus === s ? '#fff' : 'var(--text-secondary)',
                borderColor: filterStatus === s ? 'var(--accent)' : 'var(--border)',
              }}>{s.replace('_', ' ')}</button>
            ))}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {filtered.map(t => {
              const st = TASK_STATUS_STYLE[t.status] || TASK_STATUS_STYLE.TODO;
              const overdue = t.dueDate && new Date(t.dueDate) < new Date() && t.status !== 'COMPLETED';
              return (
                <div key={t.id} className="card" style={{ padding: '0.85rem 1.1rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <div style={{
                    width: 10, height: 10, borderRadius: '50%', flexShrink: 0,
                    background: t.priority === 'CRITICAL' ? '#ff6b6b' : t.priority === 'HIGH' ? '#fb923c' :
                      t.priority === 'MEDIUM' ? '#f5c842' : '#4ade80',
                  }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                      textDecoration: t.status === 'COMPLETED' ? 'line-through' : 'none',
                      color: t.status === 'COMPLETED' ? 'var(--text-muted)' : 'var(--text-primary)' }}>{t.title}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 2 }}>
                      {t.workflowName && <span style={{ color: 'var(--accent)', cursor: 'pointer' }}
                        onClick={() => navigate(`/workflows/${t.workflowId}`)}>◈ {t.workflowName}</span>}
                      {t.assigneeName && <span> · 👤 {t.assigneeName}</span>}
                    </div>
                  </div>
                  {t.dueDate && (
                    <span style={{ fontSize: '0.78rem', color: overdue ? '#ff6b6b' : 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                      {overdue ? '⚠ ' : ''}{new Date(t.dueDate).toLocaleDateString()}
                    </span>
                  )}
                  <span className="badge" style={{ background: st.bg, color: st.color }}>
                    {t.status.replace('_', ' ')}
                  </span>
                  <select value={t.status} onChange={e => handleStatusChange(t.id, e.target.value)} style={{
                    background: 'var(--bg-elevated)', border: '1px solid var(--border)',
                    color: 'var(--text-primary)', borderRadius: 'var(--radius-sm)',
                    padding: '0.3rem 0.5rem', fontSize: '0.78rem', cursor: 'pointer',
                  }}>
                    {['TODO', 'IN_PROGRESS', 'IN_REVIEW', 'COMPLETED', 'BLOCKED'].map(s =>
                      <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
                  </select>
                </div>
              );
            })}
            {filtered.length === 0 && (
              <div className="empty-state card">
                <div className="empty-state-icon">◻</div>
                <strong>No tasks found</strong>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
