import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Users, UserCog, LogOut } from 'lucide-react';
import logo from '../assets/logo.png';

const NAV = [
  { to: '/', icon: LayoutDashboard, label: 'Overview' },
  { to: '/employees', icon: Users, label: 'Employees' },
  { to: '/users', icon: UserCog, label: 'User Management' },
];

export default function Sidebar() {
  const handleLogout = () => {
    if (window.confirm('Are you sure you want to logout?')) {
      // In a real app, clear tokens/sessions here
      window.location.href = '/login'; 
    }
  };

  return (
    <aside style={{
      width: 220,
      background: 'white',
      borderRight: '1px solid var(--border-color)',
      display: 'flex',
      flexDirection: 'column',
      flexShrink: 0,
      zIndex: 30,
      boxShadow: '2px 0 8px rgba(0,0,0,0.02)'
    }}>
      {/* Sidebar Header with Logo */}
      <div style={{ 
        height: 'var(--header-height)', 
        display: 'flex', 
        alignItems: 'center', 
        padding: '0 20px',
        borderBottom: '1px solid var(--border-color)',
        gap: 10
      }}>
        <img src={logo} alt="TMS Logo" style={{ height: 32, width: 'auto', objectFit: 'contain' }} />
        <span style={{
          fontSize: 14, fontWeight: 900,
          color: '#1e40af',
          letterSpacing: '0.05em',
          fontFamily: 'var(--font-roboto)',
          textTransform: 'uppercase'
        }}>TMS SECURE</span>
      </div>
      <nav style={{ padding: '10px 8px', flex: 1 }}>
        {NAV.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            style={({ isActive }) => ({
              display: 'flex',
              alignItems: 'center',
              gap: 9,
              padding: '8px 10px',
              borderRadius: 'var(--radius-sm)',
              fontSize: 12,
              fontWeight: isActive ? 700 : 400,
              color: isActive ? 'var(--accent)' : 'var(--text-secondary)',
              background: isActive ? 'var(--bg-active)' : 'transparent',
              textDecoration: 'none',
              marginBottom: 2,
              transition: 'background 0.15s, color 0.15s',
              fontFamily: 'var(--font-roboto)'
            })}
          >
            <Icon size={15} />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* Footer with Logout */}
      <div style={{ padding: '16px', borderTop: '1px solid var(--border-color)', background: '#f8fafc' }}>
        <button 
          onClick={handleLogout}
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-start',
            gap: 10,
            padding: '8px 12px',
            background: '#fff1f2',
            color: '#e11d48',
            border: '1px solid #fecdd3',
            borderRadius: 'var(--radius-sm)',
            fontSize: 12,
            fontWeight: 700,
            cursor: 'pointer',
            transition: 'all 0.2s',
            fontFamily: 'var(--font-roboto)'
          }}
          onMouseEnter={e => {
            e.currentTarget.style.background = '#ffe4e6';
            e.currentTarget.style.borderColor = '#fda4af';
          }}
          onMouseLeave={e => {
            e.currentTarget.style.background = '#fff1f2';
            e.currentTarget.style.borderColor = '#fecdd3';
          }}
        >
          <LogOut size={14} /> Logout
        </button>
      </div>
    </aside>
  );
}
