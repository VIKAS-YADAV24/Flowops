// src/pages/NotificationsPage.tsx
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';

const TYPE_CONFIG: Record<string, { icon: string; color: string; bg: string }> = {
  INFO:              { icon: 'ℹ', color: '#6c63ff', bg: 'rgba(108,99,255,0.1)' },
  SUCCESS:           { icon: '✓', color: '#4ade80', bg: 'rgba(74,222,128,0.1)' },
  WARNING:           { icon: '⚠', color: '#f5c842', bg: 'rgba(245,200,66,0.1)' },
  ERROR:             { icon: '✕', color: '#ff6b6b', bg: 'rgba(255,107,107,0.1)' },
  APPROVAL_NEEDED:   { icon: '◉', color: '#f5c842', bg: 'rgba(245,200,66,0.1)' },
  TASK_ASSIGNED:     { icon: '◻', color: '#00d4aa', bg: 'rgba(0,212,170,0.1)' },
  WORKFLOW_UPDATED:  { icon: '◈', color: '#6c63ff', bg: 'rgba(108,99,255,0.1)' },
  DEADLINE_REMINDER: { icon: '⏰', color: '#fb923c', bg: 'rgba(251,146,60,0.1)' },
};

export default function NotificationsPage() {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  const load = async () => {
    setLoading(true);
    try { setNotifications(await api.getNotifications()); }
    catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleMarkRead = async (id: number) => {
    try { await api.markAsRead(id); load(); } catch (e) { console.error(e); }
  };

  const handleMarkAllRead = async () => {
    try { await api.markAllRead(); load(); } catch (e) { console.error(e); }
  };

  const displayed = filter === 'unread' ? notifications.filter(n => !n.read) : notifications;
  const unreadCount = notifications.filter(n => !n.read).length;

  const timeAgo = (dateStr: string) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'just now';
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    return `${Math.floor(hours / 24)}d ago`;
  };

  return (
    <div className="fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.7rem', marginBottom: '0.2rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            Notifications
            {unreadCount > 0 && (
              <span style={{
                background: 'var(--accent2)', color: '#fff',
                borderRadius: 100, padding: '0.15rem 0.6rem',
                fontSize: '0.85rem', fontWeight: 700,
              }}>{unreadCount}</span>
            )}
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{notifications.length} total notifications</p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', gap: '0.25rem', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: '0.25rem' }}>
            {(['all', 'unread'] as const).map(f => (
              <button key={f} onClick={() => setFilter(f)} style={{
                padding: '0.4rem 1rem', borderRadius: 'var(--radius-sm)', border: 'none',
                background: filter === f ? 'var(--accent)' : 'transparent',
                color: filter === f ? '#fff' : 'var(--text-secondary)',
                fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer', textTransform: 'capitalize',
              }}>{f}</button>
            ))}
          </div>
          {unreadCount > 0 && (
            <button className="btn btn-ghost btn-sm" onClick={handleMarkAllRead}>
              ✓ Mark all read
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}><div className="spinner" /></div>
      ) : displayed.length === 0 ? (
        <div className="empty-state card">
          <div className="empty-state-icon" style={{ fontSize: '2rem' }}>◉</div>
          <strong>{filter === 'unread' ? 'No unread notifications' : 'No notifications yet'}</strong>
          <p style={{ fontSize: '0.88rem' }}>Notifications will appear here as workflows and tasks are updated.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {displayed.map((n, i) => {
            const cfg = TYPE_CONFIG[n.type] || TYPE_CONFIG.INFO;
            return (
              <div key={n.id} className="card fade-in" style={{
                padding: '1rem 1.25rem',
                background: n.read ? 'var(--bg-card)' : 'var(--bg-elevated)',
                borderLeft: `3px solid ${n.read ? 'var(--border)' : cfg.color}`,
                animationDelay: `${i * 0.04}s`,
                opacity: n.read ? 0.7 : 1,
              }}>
                <div style={{ display: 'flex', gap: '0.85rem', alignItems: 'flex-start' }}>
                  {/* Icon */}
                  <div style={{
                    width: 38, height: 38, borderRadius: '50%', flexShrink: 0,
                    background: cfg.bg, display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: cfg.color, fontSize: '1rem', fontWeight: 700,
                  }}>{cfg.icon}</div>

                  {/* Content */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem', marginBottom: '0.3rem' }}>
                      <h3 style={{ fontSize: '0.92rem', fontWeight: 700, fontFamily: 'Syne' }}>{n.title}</h3>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexShrink: 0 }}>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{timeAgo(n.createdAt)}</span>
                        {!n.read && (
                          <div style={{ width: 8, height: 8, borderRadius: '50%', background: cfg.color, marginTop: 3, flexShrink: 0 }} />
                        )}
                      </div>
                    </div>
                    <p style={{ fontSize: '0.87rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{n.message}</p>

                    <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.65rem', flexWrap: 'wrap' }}>
                      {n.workflowId && (
                        <button className="btn btn-sm btn-ghost" style={{ fontSize: '0.78rem' }}
                          onClick={() => navigate(`/workflows/${n.workflowId}`)}>
                          View Workflow →
                        </button>
                      )}
                      {!n.read && (
                        <button className="btn btn-sm btn-ghost" style={{ fontSize: '0.78rem' }}
                          onClick={() => handleMarkRead(n.id)}>
                          Mark as read
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
