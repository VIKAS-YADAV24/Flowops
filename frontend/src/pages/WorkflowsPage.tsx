// src/pages/WorkflowsPage.tsx
import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { WorkflowCard } from '../components/WorkflowCard';

const STATUSES = ['ALL', 'DRAFT', 'ACTIVE', 'IN_PROGRESS', 'PENDING_APPROVAL', 'COMPLETED', 'REJECTED'];
const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];

function CreateWorkflowModal({ onClose, onCreated, users }: { onClose: () => void; onCreated: () => void; users: any[] }) {
  const [form, setForm] = useState({
    name: '', description: '', priority: 'MEDIUM', category: '', dueDate: '',
    ownerId: '', steps: [] as any[],
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [stepForm, setStepForm] = useState({ name: '', type: 'APPROVAL', assignedToId: '' });

  const f = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm({ ...form, [k]: e.target.value });

  const addStep = () => {
    if (!stepForm.name) return;
    setForm({ ...form, steps: [...form.steps, { ...stepForm, stepOrder: form.steps.length + 1, required: true }] });
    setStepForm({ name: '', type: 'APPROVAL', assignedToId: '' });
  };

  const removeStep = (i: number) => setForm({ ...form, steps: form.steps.filter((_, idx) => idx !== i) });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setError(''); setLoading(true);
    try {
      await api.createWorkflow({
        ...form,
        ownerId: form.ownerId ? Number(form.ownerId) : null,
        dueDate: form.dueDate ? new Date(form.dueDate).toISOString() : null,
        steps: form.steps.map(s => ({ ...s, assignedToId: s.assignedToId ? Number(s.assignedToId) : null })),
      });
      onCreated();
    } catch (err: any) { setError(err.message); }
    finally { setLoading(false); }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth: 580 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
          <h2 style={{ fontSize: '1.3rem' }}>Create Workflow</h2>
          <button className="btn btn-icon btn-ghost" onClick={onClose}>✕</button>
        </div>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="input-group">
            <label className="input-label">Workflow Name *</label>
            <input className="input-field" placeholder="e.g. Q3 Invoice Approval" value={form.name} onChange={f('name')} required />
          </div>
          <div className="input-group">
            <label className="input-label">Description</label>
            <textarea className="input-field" placeholder="Describe the workflow purpose..."
              value={form.description} onChange={f('description')}
              style={{ resize: 'vertical', minHeight: 72 }} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.75rem' }}>
            <div className="input-group">
              <label className="input-label">Priority</label>
              <select className="input-field" value={form.priority} onChange={f('priority')}>
                {PRIORITIES.map(p => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
            <div className="input-group">
              <label className="input-label">Category</label>
              <input className="input-field" placeholder="Finance, HR..." value={form.category} onChange={f('category')} />
            </div>
            <div className="input-group">
              <label className="input-label">Due Date</label>
              <input className="input-field" type="datetime-local" value={form.dueDate} onChange={f('dueDate')} />
            </div>
          </div>
          <div className="input-group">
            <label className="input-label">Owner</label>
            <select className="input-field" value={form.ownerId} onChange={f('ownerId')}>
              <option value="">Assign to self</option>
              {users.map(u => <option key={u.id} value={u.id}>{u.fullName} ({u.role})</option>)}
            </select>
          </div>

          {/* Steps */}
          <div>
            <label className="input-label" style={{ display: 'block', marginBottom: '0.6rem' }}>
              Workflow Steps ({form.steps.length})
            </label>
            {form.steps.map((s, i) => (
              <div key={i} style={{
                display: 'flex', alignItems: 'center', gap: '0.5rem',
                background: 'var(--bg-elevated)', borderRadius: 'var(--radius-sm)',
                padding: '0.5rem 0.75rem', marginBottom: '0.4rem',
              }}>
                <span style={{ color: 'var(--accent)', fontSize: '0.78rem', fontWeight: 700,
                  background: 'var(--accent-soft)', padding: '0.1rem 0.4rem', borderRadius: 4 }}>{i + 1}</span>
                <span style={{ flex: 1, fontSize: '0.88rem' }}>{s.name}</span>
                <span className="tag">{s.type}</span>
                <button type="button" style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
                  onClick={() => removeStep(i)}>✕</button>
              </div>
            ))}
            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
              <input className="input-field" placeholder="Step name" value={stepForm.name}
                onChange={e => setStepForm({ ...stepForm, name: e.target.value })}
                style={{ flex: 2 }} onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addStep())} />
              <select className="input-field" value={stepForm.type}
                onChange={e => setStepForm({ ...stepForm, type: e.target.value })} style={{ flex: 1 }}>
                {['APPROVAL', 'REVIEW', 'TASK', 'NOTIFICATION', 'DECISION', 'SIGN_OFF'].map(t =>
                  <option key={t} value={t}>{t}</option>)}
              </select>
              <select className="input-field" value={stepForm.assignedToId}
                onChange={e => setStepForm({ ...stepForm, assignedToId: e.target.value })} style={{ flex: 1 }}>
                <option value="">Unassigned</option>
                {users.map(u => <option key={u.id} value={u.id}>{u.fullName}</option>)}
              </select>
              <button type="button" className="btn btn-ghost" onClick={addStep}>+ Add</button>
            </div>
          </div>

          {error && <div style={{ color: '#ff6b6b', fontSize: '0.85rem' }}>{error}</div>}

          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Creating…' : 'Create Workflow'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function WorkflowsPage() {
  const { user } = useAuth();
  const [workflows, setWorkflows] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [filter, setFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [loading, setLoading] = useState(true);

  const canManage = user?.role === 'ADMIN' || user?.role === 'MANAGER';

  const load = async () => {
    setLoading(true);
    try {
      const [wf, us] = await Promise.all([api.getWorkflows(), canManage ? api.getUsers() : Promise.resolve([])]);
      setWorkflows(wf); setUsers(us);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleStatusChange = async (id: number, status: string) => {
    try { await api.updateWorkflowStatus(id, status); load(); } catch (e) { console.error(e); }
  };

  const filtered = workflows.filter(w => {
    const matchStatus = filter === 'ALL' || w.status === filter;
    const matchSearch = !search || w.name.toLowerCase().includes(search.toLowerCase()) ||
      (w.description || '').toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  return (
    <div className="fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.7rem', marginBottom: '0.2rem' }}>Workflows</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            {filtered.length} workflow{filtered.length !== 1 ? 's' : ''} found
          </p>
        </div>
        {canManage && (
          <button className="btn btn-primary" onClick={() => setShowCreate(true)}>
            + New Workflow
          </button>
        )}
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <input className="input-field" placeholder="Search workflows…" value={search}
          onChange={e => setSearch(e.target.value)}
          style={{ maxWidth: 240 }} />
        <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
          {STATUSES.map(s => (
            <button key={s} onClick={() => setFilter(s)} style={{
              padding: '0.35rem 0.85rem', borderRadius: 100, border: '1px solid',
              fontSize: '0.78rem', fontWeight: 600, cursor: 'pointer', transition: 'all 0.15s',
              background: filter === s ? 'var(--accent)' : 'transparent',
              color: filter === s ? '#fff' : 'var(--text-secondary)',
              borderColor: filter === s ? 'var(--accent)' : 'var(--border)',
            }}>{s === 'IN_PROGRESS' ? 'In Progress' : s === 'PENDING_APPROVAL' ? 'Pending' : s.charAt(0) + s.slice(1).toLowerCase()}</button>
          ))}
        </div>
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}><div className="spinner" /></div>
      ) : filtered.length === 0 ? (
        <div className="empty-state card">
          <div className="empty-state-icon" style={{ fontSize: '2rem' }}>◈</div>
          <strong>No workflows found</strong>
          <p style={{ fontSize: '0.88rem' }}>{canManage ? 'Create your first workflow to get started.' : 'No workflows match your filters.'}</p>
          {canManage && <button className="btn btn-primary" onClick={() => setShowCreate(true)}>+ New Workflow</button>}
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1rem' }}>
          {filtered.map(w => (
            <WorkflowCard key={w.id} workflow={w} canManage={canManage} onStatusChange={handleStatusChange} />
          ))}
        </div>
      )}

      {showCreate && (
        <CreateWorkflowModal users={users} onClose={() => setShowCreate(false)} onCreated={() => { setShowCreate(false); load(); }} />
      )}
    </div>
  );
}
