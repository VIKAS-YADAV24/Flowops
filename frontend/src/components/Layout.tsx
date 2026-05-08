// src/components/Layout.tsx
import React, { useState, useEffect } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

const NAV = [
  { to: '/',              label: 'Dashboard',      icon: '⬡' },
  { to: '/workflows',     label: 'Workflows',      icon: '◈' },
  { to: '/tasks',         label: 'My Tasks',       icon: '◻' },
  { to: '/analytics',     label: 'Analytics',      icon: '◎' },
  { to: '/notifications', label: 'Notifications',  icon: '◉' },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [unread, setUnread] = useState(0);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    api.getUnreadCount().then((d: any) => setUnread(d.count)).catch(() => {});
    const iv = setInterval(() => {
      api.getUnreadCount().then((d: any) => setUnread(d.count)).catch(() => {});
    }, 15000);
    return () => clearInterval(iv);
  }, []);

  const handleLogout = () => { logout(); navigate('/login'); };

  const roleBadgeColor: Record<string, string> = {
    ADMIN: '#ff6b9d', MANAGER: '#6c63ff', EMPLOYEE: '#00d4aa', VIEWER: '#f5c842'
  };

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      {/* Sidebar */}
      <aside style={{
        width: collapsed ? 72 : 240,
        background: 'var(--bg-card)',
        borderRight: '1px solid var(--border)',
        display: 'flex', flexDirection: 'column',
        transition: 'width 0.25s ease',
        flexShrink: 0, overflow: 'hidden',
        position: 'relative', zIndex: 10,
      }}>
        {/* Logo */}
        <div style={{
          padding: collapsed ? '1.5rem 0' : '1.5rem',
          borderBottom: '1px solid var(--border)',
          display: 'flex', alignItems: 'center', gap: '0.75rem',
          justifyContent: collapsed ? 'center' : 'flex-start',
        }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: 'linear-gradient(135deg, var(--accent), var(--accent2))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontWeight: 900, fontSize: '1.1rem', color: '#fff', flexShrink: 0,
            boxShadow: '0 4px 16px var(--accent-glow)',
          }}>W</div>
          {!collapsed && (
            <div>
              <div style={{ fontFamily: 'Syne', fontWeight: 800, fontSize: '1rem', letterSpacing: '-0.01em' }}>FlowOps</div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: 1 }}>Workflow System</div>
            </div>
          )}
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: '1rem 0', display: 'flex', flexDirection: 'column', gap: 2 }}>
          {NAV.map(({ to, label, icon }) => (
            <NavLink key={to} to={to} end={to === '/'}
              style={({ isActive }) => ({
                display: 'flex', alignItems: 'center',
                gap: '0.75rem',
                padding: collapsed ? '0.7rem' : '0.7rem 1.2rem',
                margin: '0 0.5rem',
                borderRadius: 'var(--radius-sm)',
                color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                background: isActive ? 'var(--accent-soft)' : 'transparent',
                borderLeft: isActive ? '2px solid var(--accent)' : '2px solid transparent',
                transition: 'all 0.15s',
                fontSize: '0.9rem', fontWeight: 500,
                justifyContent: collapsed ? 'center' : 'flex-start',
                position: 'relative',
              })}
            >
              <span style={{ fontSize: '1.1rem', flexShrink: 0 }}>{icon}</span>
              {!collapsed && <span>{label}</span>}
              {label === 'Notifications' && unread > 0 && (
                <span style={{
                  marginLeft: 'auto',
                  background: 'var(--accent2)', color: '#fff',
                  borderRadius: 100, padding: '0.1rem 0.45rem',
                  fontSize: '0.7rem', fontWeight: 700,
                  ...(collapsed ? { position: 'absolute', top: 4, right: 4, padding: '0.1rem 0.3rem' } : {}),
                }}>{unread}</span>
              )}
            </NavLink>
          ))}
        </nav>

        {/* User Profile */}
        <div style={{
          padding: collapsed ? '1rem 0' : '1rem',
          borderTop: '1px solid var(--border)',
          display: 'flex', alignItems: 'center', gap: '0.75rem',
          justifyContent: collapsed ? 'center' : 'flex-start',
        }}>
          <div className="avatar" style={{ width: 36, height: 36, fontSize: '0.78rem' }}>
            {user?.avatarInitials || user?.username?.substring(0, 2).toUpperCase()}
          </div>
          {!collapsed && (
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: '0.85rem', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {user?.fullName || user?.username}
              </div>
              <span style={{
                fontSize: '0.68rem', fontWeight: 700, padding: '0.1rem 0.45rem',
                borderRadius: 100, background: 'rgba(0,0,0,0.3)',
                color: roleBadgeColor[user?.role || ''] || 'var(--text-muted)',
              }}>
                {user?.role}
              </span>
            </div>
          )}
          {!collapsed && (
            <button className="btn btn-icon btn-ghost" onClick={handleLogout}
              title="Logout" style={{ flexShrink: 0, padding: '0.4rem' }}>
              ⎋
            </button>
          )}
        </div>

        {/* Collapse toggle */}
        <button onClick={() => setCollapsed(!collapsed)} style={{
          position: 'absolute', top: '50%', right: -12, transform: 'translateY(-50%)',
          width: 24, height: 24, borderRadius: '50%',
          background: 'var(--bg-elevated)', border: '1px solid var(--border-bright)',
          color: 'var(--text-secondary)', fontSize: '0.7rem',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          cursor: 'pointer', transition: 'all 0.2s', zIndex: 11,
        }}>
          {collapsed ? '›' : '‹'}
        </button>
      </aside>

      {/* Main */}
      <main style={{ flex: 1, overflow: 'auto', background: 'var(--bg-base)' }}>
        <div style={{ maxWidth: 1280, margin: '0 auto', padding: '2rem' }}>
          <Outlet />
        </div>
      </main>
    </div>
  );
}
