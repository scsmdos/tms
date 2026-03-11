import React from 'react';
import { User } from 'lucide-react';

export default function Header({ lastUpdated }) {
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  return (
    <header style={{
      height: 'var(--header-height)',
      background: 'white',
      borderBottom: '1px solid var(--border-color)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 24px',
      zIndex: 20
    }}>
      {/* Left — Welcome Message (now starts from the edge) */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <p style={{
          fontSize: 13, fontWeight: 500, color: 'var(--text-secondary)',
          margin: 0, letterSpacing: '0.01em'
        }}>
          {getGreeting()}, <span style={{ fontWeight: 700, color: '#2563eb' }}>System Admin</span>
        </p>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
        {lastUpdated && (
          <span style={{ fontSize: 11, color: '#94a3b8', fontFamily: 'var(--font-roboto)', fontWeight: 500 }}>
            Sync Status: <span style={{ color: '#059669', fontWeight: 600 }}>{lastUpdated}</span>
          </span>
        )}

        {/* Profile Section */}
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: 12, 
          padding: '4px 4px 4px 12px', 
          background: '#f8fafc', 
          borderRadius: 30, 
          border: '1px solid #e2e8f0',
          cursor: 'pointer'
        }}>
          <div style={{ textAlign: 'right' }}>
            <p style={{ 
              fontSize: 12, 
              fontWeight: 800, 
              color: '#1e40af', 
              fontFamily: 'var(--font-roboto)', 
              margin: 0,
              background: 'linear-gradient(90deg, #1e40af, #6366f1)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent'
            }}>
              System Admin
            </p>
            <p style={{ fontSize: 10, color: '#94a3b8', fontFamily: 'var(--font-roboto)', margin: 0, fontWeight: 500 }}>
              admin@example.com
            </p>
          </div>
          <div style={{
            width: 32, height: 32, borderRadius: '50%',
            background: 'white', border: '1px solid #bfdbfe',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 2px 4px rgba(37,99,235,0.1)'
          }}>
            <User size={16} style={{ color: '#2563eb' }} />
          </div>
        </div>
      </div>
    </header>
  );
}
