// src/components/WorkflowCard.tsx
import React from 'react';
import { useNavigate } from 'react-router-dom';

const STATUS_STYLE: Record<string, { bg: string; color: string; label: string }> = {
  DRAFT:            { bg: 'rgba(90,90,122,0.15)',  color: '#5a5a7a', label: 'Draft' },
  ACTIVE:           { bg: 'rgba(108,99,255,0.15)', color: '#6c63ff', label: 'Active' },
  IN_PROGRESS:      { bg: 'rgba(0,212,170,0.15)',  color: '#00d4aa', label: 'In Progress' },
  PENDING_APPROVAL: { bg: 'rgba(245,200,66,0.15)', color: '#f5c842', label: 'Pending Approval' },
  COMPLETED:        { bg: 'rgba(74,222,128,0.15)', color: '#4ade80', label: 'Completed' },
  REJECTED:         { bg: 'rgba(255,107,107,0.15)',color: '#ff6b6b', label: 'Rejected' },
  CANCELLED:        { bg: 'rgba(136,136,136,0.15)',color: '#888',    label: 'Cancelled' },
  ON_HOLD:          { bg: 'rgba(251,146,60,0.15)', color: '#fb923c', label: 'On Hold' },
};

const PRIORITY_STYLE: Record<string, { color: string; dot: string }> = {
  LOW:      { color: '#4ade80', dot: '●' },
  MEDIUM:   { color: '#f5c842', dot: '●' },
  HIGH:     { color: '#fb923c', dot: '●' },
  CRITICAL: { color: '#ff6b6b', dot: '◆' },
};

export function StatusBadge({ status }: { status: string }) {
  const style = STATUS_STYLE[status] || STATUS_STYLE.DRAFT;
  return (
    <span className="badge" style={{ background: style.bg, color: style.color }}>
      {style.label}
    </span>
  );
}

export function PriorityBadge({ priority }: { priority: string }) {
  const style = PRIORITY_STYLE[priority] || PRIORITY_STYLE.MEDIUM;
  return (
    <span style={{ color: style.color, fontSize: '0.78rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 }}>
      <span style={{ fontSize: '0.55rem' }}>{style.dot}</span>
      {priority}
    </span>
  );
}

export function ProgressRing({ pct, size = 44 }: { pct: number; size?: number }) {
  const r = (size - 6) / 2;
  const circ = 2 * Math.PI * r;
  const dash = circ * (pct / 100);
  return (
    <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--bg-hover)" strokeWidth={4} />
      <circle cx={size / 2} cy={size / 2} r={r} fill="none"
        stroke="url(#grad)" strokeWidth={4}
        strokeDasharray={`${dash} ${circ}`} strokeLinecap="round" />
      <defs>
        <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#6c63ff" />
          <stop offset="100%" stopColor="#ff6b9d" />
        </linearGradient>
      </defs>
    </svg>
  );
}

interface WorkflowCardProps {
  workflow: any;
  onStatusChange?: (id: number, status: string) => void;
  canManage?: boolean;
}

export function WorkflowCard({ workflow, onStatusChange, canManage }: WorkflowCardProps) {
  const navigate = useNavigate();
  const overdue = workflow.dueDate && new Date(workflow.dueDate) < new Date() && workflow.status !== 'COMPLETED';

  return (
    <div className="card fade-in" style={{ cursor: 'pointer', position: 'relative', overflow: 'hidden' }}
      onClick={() => navigate(`/workflows/${workflow.id}`)}>
      {/* Accent line */}
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, height: 3,
        background: `linear-gradient(90deg, var(--accent), var(--accent2))`,
        opacity: workflow.status === 'COMPLETED' ? 0.4 : 1,
      }} />

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.85rem' }}>
        <div style={{ flex: 1, minWidth: 0, marginRight: '0.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.3rem', flexWrap: 'wrap' }}>
            <StatusBadge status={workflow.status} />
            {workflow.priority && <PriorityBadge priority={workflow.priority} />}
          </div>
          <h3 style={{ fontSize: '0.98rem', fontFamily: 'Syne', fontWeight: 700, marginBottom: '0.25rem',
            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {workflow.name}
          </h3>
          {workflow.description && (
            <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', overflow: 'hidden',
              display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' as const }}>
              {workflow.description}
            </p>
          )}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, flexShrink: 0 }}>
          <ProgressRing pct={workflow.completionPercentage} />
          <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 600 }}>
            {workflow.completionPercentage}%
          </span>
        </div>
      </div>

      {/* Progress bar */}
      <div className="progress-bar" style={{ marginBottom: '0.9rem' }}>
        <div className="progress-fill" style={{ width: `${workflow.completionPercentage}%` }} />
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
        <div style={{ display: 'flex', gap: '1rem' }}>
          {workflow.totalTasks > 0 && (
            <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
              <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{workflow.completedTasks}</span>
              /{workflow.totalTasks} tasks
            </span>
          )}
          {workflow.totalSteps > 0 && (
            <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
              <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{workflow.completedSteps}</span>
              /{workflow.totalSteps} steps
            </span>
          )}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          {workflow.ownerInitials && (
            <div className="avatar" style={{ width: 26, height: 26, fontSize: '0.68rem' }} title={workflow.ownerName}>
              {workflow.ownerInitials}
            </div>
          )}
          {workflow.dueDate && (
            <span style={{
              fontSize: '0.75rem',
              color: overdue ? '#ff6b6b' : 'var(--text-muted)',
              fontWeight: overdue ? 600 : 400,
            }}>
              {overdue ? '⚠ ' : ''}
              {new Date(workflow.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
            </span>
          )}
        </div>
      </div>

      {canManage && workflow.status === 'PENDING_APPROVAL' && (
        <div style={{ marginTop: '1rem', display: 'flex', gap: '0.5rem' }}
          onClick={e => e.stopPropagation()}>
          <button className="btn btn-sm" style={{ background: 'var(--accent3-soft)', color: 'var(--accent3)', border: '1px solid rgba(0,212,170,0.25)', flex: 1 }}
            onClick={() => onStatusChange?.(workflow.id, 'COMPLETED')}>✓ Approve</button>
          <button className="btn btn-sm btn-danger" style={{ flex: 1 }}
            onClick={() => onStatusChange?.(workflow.id, 'REJECTED')}>✗ Reject</button>
        </div>
      )}
    </div>
  );
}

export function StatCard({ label, value, sub, color, icon }: {
  label: string; value: string | number; sub?: string; color?: string; icon?: string;
}) {
  return (
    <div className="card" style={{ position: 'relative', overflow: 'hidden' }}>
      <div style={{
        position: 'absolute', top: -20, right: -20, width: 80, height: 80,
        borderRadius: '50%', background: `${color || 'var(--accent)'}14`, pointerEvents: 'none',
      }} />
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 600, marginBottom: '0.5rem' }}>
            {label}
          </p>
          <p style={{ fontSize: '2rem', fontFamily: 'Syne', fontWeight: 800, color: color || 'var(--text-primary)', lineHeight: 1 }}>
            {value}
          </p>
          {sub && <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '0.35rem' }}>{sub}</p>}
        </div>
        {icon && (
          <span style={{
            fontSize: '1.5rem', width: 44, height: 44, borderRadius: 12,
            background: `${color || 'var(--accent)'}18`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>{icon}</span>
        )}
      </div>
    </div>
  );
}
