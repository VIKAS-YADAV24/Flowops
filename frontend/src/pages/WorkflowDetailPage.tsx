// src/pages/WorkflowDetailPage.tsx
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { StatusBadge, PriorityBadge, ProgressRing } from '../components/WorkflowCard';

const STEP_STATUS_COLOR: Record<string, string> = {
  PENDING: 'var(--text-muted)', IN_PROGRESS: 'var(--accent)', COMPLETED: '#4ade80',
  SKIPPED: '#888', REJECTED: '#ff6b6b',
};

function TaskRow({ task, onStatusChange }: { task: any; onStatusChange: (id: number, s: string) => void }) {
  const TASK_STATUSES = ['TODO', 'IN_PROGRESS', 'IN_REVIEW', 'COMPLETED', 'BLOCKED'];
  const overdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'COMPLETED';

  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: '0.75rem',
      padding: '0.75rem', borderRadius: 'var(--radius-sm)',
      background: 'var(--bg-elevated)', border: '1px solid var(--border)',
      transition: 'border-color 0.15s',
    }}>
      <div style={{
        width: 10, height: 10, borderRadius: '50%', flexShrink: 0,
        background: task.priority === 'CRITICAL' ? '#ff6b6b' : task.priority === 'HIGH' ? '#fb923c' :
          task.priority === 'MEDIUM' ? '#f5c842' : '#4ade80',
      }} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: '0.9rem', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
          textDecoration: task.status === 'COMPLETED' ? 'line-through' : 'none',
          color: task.status === 'COMPLETED' ? 'var(--text-muted)' : 'var(--text-primary)',
        }}>{task.title}</div>
        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 2, display: 'flex', gap: '0.5rem' }}>
          {task.assigneeName && <span>👤 {task.assigneeName}</span>}
          {task.dueDate && <span style={{ color: overdue ? '#ff6b6b' : 'var(--text-muted)' }}>
            {overdue ? '⚠ ' : ''}📅 {new Date(task.dueDate).toLocaleDateString()}
          </span>}
        </div>
      </div>
      <select value={task.status} onChange={e => onStatusChange(task.id, e.target.value)}
        style={{
          background: 'var(--bg-card)', border: '1px solid var(--border)',
          color: 'var(--text-primary)', borderRadius: 'var(--radius-sm)',
          padding: '0.3rem 0.5rem', fontSize: '0.78rem', cursor: 'pointer',
        }}>
        {TASK_STATUSES.map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
      </select>
    </div>
  );
}

export default function WorkflowDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [workflow, setWorkflow] = useState<any>(null);
  const [tasks, setTasks] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddTask, setShowAddTask] = useState(false);
  const [taskForm, setTaskForm] = useState({ title: '', description: '', priority: 'MEDIUM', assigneeId: '', dueDate: '' });
  const [activeTab, setActiveTab] = useState<'overview' | 'tasks' | 'steps'>('overview');

  const canManage = user?.role === 'ADMIN' || user?.role === 'MANAGER';

  const load = async () => {
    try {
      const [wf, tk, us] = await Promise.all([
        api.getWorkflow(Number(id)),
        api.getTasks(),
        canManage ? api.getUsers() : Promise.resolve([]),
      ]);
      setWorkflow(wf);
      setTasks(tk.filter((t: any) => t.workflowId === Number(id)));
      setUsers(us);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [id]);

  const handleTaskStatus = async (taskId: number, status: string) => {
    try { await api.updateTaskStatus(taskId, status); load(); } catch (e) { console.error(e); }
  };

  const handleWorkflowStatus = async (status: string) => {
    try { await api.updateWorkflowStatus(Number(id), status); load(); } catch (e) { console.error(e); }
  };

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.createTask({
        ...taskForm, workflowId: Number(id),
        assigneeId: taskForm.assigneeId ? Number(taskForm.assigneeId) : null,
        dueDate: taskForm.dueDate ? new Date(taskForm.dueDate).toISOString() : null,
      });
      setShowAddTask(false);
      setTaskForm({ title: '', description: '', priority: 'MEDIUM', assigneeId: '', dueDate: '' });
      load();
    } catch (e) { console.error(e); }
  };

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}><div className="spinner" /></div>;
  if (!workflow) return <div className="empty-state">Workflow not found.</div>;

  const completedTasks = tasks.filter(t => t.status === 'COMPLETED').length;
  const overdueTasks = tasks.filter(t => t.dueDate && new Date(t.dueDate) < new Date() && t.status !== 'COMPLETED').length;

  const STATUS_TRANSITIONS: Record<string, string[]> = {
    DRAFT: ['ACTIVE'],
    ACTIVE: ['IN_PROGRESS', 'CANCELLED'],
    IN_PROGRESS: ['PENDING_APPROVAL', 'ON_HOLD', 'CANCELLED'],
    PENDING_APPROVAL: ['COMPLETED', 'REJECTED'],
    ON_HOLD: ['IN_PROGRESS', 'CANCELLED'],
    REJECTED: ['IN_PROGRESS'],
  };
  const nextStatuses = canManage ? (STATUS_TRANSITIONS[workflow.status] || []) : [];

  return (
    <div className="fade-in">
      {/* Back */}
      <button className="btn btn-ghost btn-sm" onClick={() => navigate('/workflows')}
        style={{ marginBottom: '1rem' }}>← Back to Workflows</button>

      {/* Header card */}
      <div className="card" style={{ marginBottom: '1.5rem', position: 'relative', overflow: 'hidden' }}>
        <div style={{
          position: 'absolute', top: 0, left: 0, right: 0, height: 4,
          background: 'linear-gradient(90deg, var(--accent), var(--accent2), var(--accent3))',
        }} />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.6rem', flexWrap: 'wrap' }}>
              <StatusBadge status={workflow.status} />
              {workflow.priority && <PriorityBadge priority={workflow.priority} />}
              {workflow.category && <span className="tag">{workflow.category}</span>}
            </div>
            <h1 style={{ fontSize: '1.6rem', marginBottom: '0.4rem' }}>{workflow.name}</h1>
            {workflow.description && <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>{workflow.description}</p>}
            <div style={{ display: 'flex', gap: '1.5rem', marginTop: '0.75rem', flexWrap: 'wrap' }}>
              {workflow.ownerName && (
                <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <div className="avatar" style={{ width: 22, height: 22, fontSize: '0.62rem' }}>{workflow.ownerInitials}</div>
                  {workflow.ownerName}
                </span>
              )}
              {workflow.dueDate && (
                <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                  📅 Due {new Date(workflow.dueDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                </span>
              )}
              <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                🗓 Created {new Date(workflow.createdAt).toLocaleDateString()}
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.4rem' }}>
            <ProgressRing pct={workflow.completionPercentage} size={64} />
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
              {workflow.completionPercentage}% done
            </span>
          </div>
        </div>

        {/* Quick stats */}
        <div style={{ display: 'flex', gap: '1.5rem', marginTop: '1.25rem', padding: '1rem', background: 'var(--bg-elevated)', borderRadius: 'var(--radius-sm)', flexWrap: 'wrap' }}>
          {[
            { label: 'Total Tasks', value: tasks.length },
            { label: 'Completed', value: completedTasks, color: '#4ade80' },
            { label: 'Overdue', value: overdueTasks, color: overdueTasks > 0 ? '#ff6b6b' : 'var(--text-secondary)' },
            { label: 'Steps', value: `${workflow.completedSteps}/${workflow.totalSteps}` },
          ].map(({ label, value, color }) => (
            <div key={label}>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{label}</div>
              <div style={{ fontSize: '1.2rem', fontWeight: 700, fontFamily: 'Syne', color: color || 'var(--text-primary)' }}>{value}</div>
            </div>
          ))}
        </div>

        {/* Status actions */}
        {nextStatuses.length > 0 && (
          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', alignSelf: 'center' }}>Move to:</span>
            {nextStatuses.map(s => (
              <button key={s} className="btn btn-sm btn-ghost" onClick={() => handleWorkflowStatus(s)}>
                {s.replace('_', ' ')}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '0.25rem', marginBottom: '1.5rem', background: 'var(--bg-card)', padding: '0.3rem', borderRadius: 'var(--radius-md)', width: 'fit-content', border: '1px solid var(--border)' }}>
        {(['overview', 'tasks', 'steps'] as const).map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)} style={{
            padding: '0.5rem 1.2rem', borderRadius: 'var(--radius-sm)', border: 'none',
            background: activeTab === tab ? 'var(--accent)' : 'transparent',
            color: activeTab === tab ? '#fff' : 'var(--text-secondary)',
            fontWeight: 600, fontSize: '0.88rem', cursor: 'pointer', transition: 'all 0.15s',
            textTransform: 'capitalize',
          }}>{tab}</button>
        ))}
      </div>

      {/* Tab content */}
      {activeTab === 'overview' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div className="card">
            <h3 style={{ marginBottom: '1rem', fontSize: '1rem' }}>Task Breakdown</h3>
            {['TODO', 'IN_PROGRESS', 'IN_REVIEW', 'COMPLETED', 'BLOCKED'].map(s => {
              const count = tasks.filter(t => t.status === s).length;
              if (count === 0) return null;
              return (
                <div key={s} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem' }}>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{s.replace('_', ' ')}</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <div style={{ width: 80, height: 6, background: 'var(--bg-hover)', borderRadius: 3, overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${tasks.length > 0 ? (count / tasks.length) * 100 : 0}%`,
                        background: s === 'COMPLETED' ? '#4ade80' : s === 'BLOCKED' ? '#ff6b6b' : 'var(--accent)', borderRadius: 3 }} />
                    </div>
                    <span style={{ fontSize: '0.85rem', fontWeight: 600, minWidth: 20, textAlign: 'right' }}>{count}</span>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="card">
            <h3 style={{ marginBottom: '1rem', fontSize: '1rem' }}>Workflow Info</h3>
            {[
              ['Status', workflow.status.replace('_', ' ')],
              ['Priority', workflow.priority || '-'],
              ['Category', workflow.category || '-'],
              ['Owner', workflow.ownerName || '-'],
              ['Created', new Date(workflow.createdAt).toLocaleDateString()],
              ['Updated', new Date(workflow.updatedAt).toLocaleDateString()],
            ].map(([k, v]) => (
              <div key={k} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.6rem' }}>
                <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>{k}</span>
                <span style={{ fontSize: '0.85rem', fontWeight: 500 }}>{v}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'tasks' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <h2 style={{ fontSize: '1.1rem' }}>Tasks ({tasks.length})</h2>
            {canManage && (
              <button className="btn btn-primary btn-sm" onClick={() => setShowAddTask(!showAddTask)}>
                + Add Task
              </button>
            )}
          </div>

          {showAddTask && (
            <div className="card pop-in" style={{ marginBottom: '1rem' }}>
              <form onSubmit={handleAddTask} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <h3 style={{ fontSize: '1rem', marginBottom: '0.25rem' }}>New Task</h3>
                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: '0.75rem' }}>
                  <input className="input-field" placeholder="Task title *" required
                    value={taskForm.title} onChange={e => setTaskForm({ ...taskForm, title: e.target.value })} />
                  <select className="input-field" value={taskForm.priority} onChange={e => setTaskForm({ ...taskForm, priority: e.target.value })}>
                    {['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'].map(p => <option key={p} value={p}>{p}</option>)}
                  </select>
                  <input className="input-field" type="datetime-local"
                    value={taskForm.dueDate} onChange={e => setTaskForm({ ...taskForm, dueDate: e.target.value })} />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '0.75rem' }}>
                  <input className="input-field" placeholder="Description (optional)"
                    value={taskForm.description} onChange={e => setTaskForm({ ...taskForm, description: e.target.value })} />
                  <select className="input-field" value={taskForm.assigneeId} onChange={e => setTaskForm({ ...taskForm, assigneeId: e.target.value })}>
                    <option value="">Unassigned</option>
                    {users.map(u => <option key={u.id} value={u.id}>{u.fullName}</option>)}
                  </select>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => setShowAddTask(false)}>Cancel</button>
                  <button type="submit" className="btn btn-primary btn-sm">Add Task</button>
                </div>
              </form>
            </div>
          )}

          {tasks.length === 0 ? (
            <div className="empty-state card">
              <div className="empty-state-icon">◻</div>
              <strong>No tasks yet</strong>
              {canManage && <button className="btn btn-primary btn-sm" onClick={() => setShowAddTask(true)}>Add First Task</button>}
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {tasks.map(t => <TaskRow key={t.id} task={t} onStatusChange={handleTaskStatus} />)}
            </div>
          )}
        </div>
      )}

      {activeTab === 'steps' && (
        <div>
          <h2 style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>Workflow Steps ({workflow.totalSteps})</h2>
          {workflow.totalSteps === 0 ? (
            <div className="empty-state card">
              <div className="empty-state-icon">◈</div>
              <strong>No steps defined</strong>
              <p style={{ fontSize: '0.85rem' }}>Steps were not configured for this workflow.</p>
            </div>
          ) : (
            <div style={{ position: 'relative' }}>
              {/* Connector line */}
              <div style={{ position: 'absolute', left: 19, top: 20, bottom: 20, width: 2, background: 'var(--border)', zIndex: 0 }} />
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {/* Steps rendered from workflow data */}
                {Array.from({ length: workflow.totalSteps }, (_, i) => ({
                  order: i + 1,
                  status: i < workflow.completedSteps ? 'COMPLETED' : i === workflow.completedSteps ? 'IN_PROGRESS' : 'PENDING',
                })).map(step => (
                  <div key={step.order} style={{
                    display: 'flex', alignItems: 'center', gap: '1rem',
                    background: 'var(--bg-card)', border: '1px solid var(--border)',
                    borderRadius: 'var(--radius-md)', padding: '1rem', position: 'relative', zIndex: 1,
                  }}>
                    <div style={{
                      width: 38, height: 38, borderRadius: '50%', flexShrink: 0,
                      background: step.status === 'COMPLETED' ? 'rgba(74,222,128,0.15)' :
                        step.status === 'IN_PROGRESS' ? 'var(--accent-soft)' : 'var(--bg-elevated)',
                      border: `2px solid ${STEP_STATUS_COLOR[step.status]}`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      color: STEP_STATUS_COLOR[step.status], fontWeight: 700, fontSize: '0.9rem',
                    }}>
                      {step.status === 'COMPLETED' ? '✓' : step.order}
                    </div>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>Step {step.order}</div>
                      <div style={{ fontSize: '0.78rem', color: STEP_STATUS_COLOR[step.status], fontWeight: 600 }}>
                        {step.status.replace('_', ' ')}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
