import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Search, Users as UsersIcon } from 'lucide-react';

export default function Employees({ employees, loading }) {
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  const filtered = employees.filter(e =>
    e.name.toLowerCase().includes(search.toLowerCase()) ||
    e.employee_id.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-5 overflow-y-auto h-full" style={{ fontFamily: 'var(--font-roboto)', background: 'var(--bg-app)' }}>
      
      {/* Professional Header Bar (Pati) */}
      <div style={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'space-between', 
        marginBottom: 20,
        background: 'white',
        padding: '12px 20px',
        borderRadius: 'var(--radius-sm)',
        border: '1px solid var(--border-color)',
        boxShadow: '0 2px 4px rgba(0,0,0,0.02)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ 
            background: '#eff6ff', 
            padding: 8, 
            borderRadius: 6, 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            border: '1px solid #dbeafe'
          }}>
            <UsersIcon size={18} style={{ color: '#2563eb' }} />
          </div>
          <div>
            <h1 style={{ color: 'var(--text-primary)', fontSize: 15, fontWeight: 700, letterSpacing: '0.02em', margin: 0 }}>EMPLOYEE DIRECTORY</h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: 11, marginTop: 2, fontWeight: 500 }}>
              {employees.length} total members <span style={{ opacity: 0.5, margin: '0 4px' }}>•</span> click row to track
            </p>
          </div>
        </div>

        {/* Search Bar */}
        <div style={{ position: 'relative' }}>
          <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
          <input
            type="text"
            placeholder="Search by name or ID..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius-sm)', 
              padding: '8px 12px 8px 32px',
              fontSize: 12, 
              fontFamily: 'var(--font-roboto)',
              color: 'var(--text-primary)', 
              outline: 'none', 
              width: 260,
              background: '#fafafa',
              transition: 'all 0.2s'
            }}
            onFocus={e => {
              e.target.style.borderColor = '#3b82f6';
              e.target.style.background = '#fff';
              e.target.style.boxShadow = '0 0 0 3px rgba(59, 130, 246, 0.1)';
            }}
            onBlur={e => {
              e.target.style.borderColor = 'var(--border-color)';
              e.target.style.background = '#fafafa';
              e.target.style.boxShadow = 'none';
            }}
          />
        </div>
      </div>

      <div style={{ background: 'white', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', overflow: 'hidden', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)' }}>
        {/* Table Header */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '48px 1fr 140px 120px 150px 120px 100px',
          background: '#f8fafc', 
          borderBottom: '1px solid var(--border-color)',
          padding: '10px 16px', 
          gap: 12
        }}>
          {['#', 'Employee', 'Username', 'Status', 'Last Seen', 'Speed', 'Map'].map(h => (
            <span key={h} style={{ fontSize: 10, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{h}</span>
          ))}
        </div>

        {loading ? (
          <div style={{ padding: 48, textAlign: 'center', fontSize: 12, color: 'var(--text-secondary)' }}>
            <div style={{ marginBottom: 10 }}>Loading employees...</div>
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ padding: 48, textAlign: 'center', fontSize: 12, color: 'var(--text-secondary)' }}>No matching employees found.</div>
        ) : (
          filtered.map((emp, idx) => {
            const loc = emp.locations?.[0];
            const isOnline = emp.status === 'ONLINE';
            return (
              <div
                key={emp.id}
                onClick={() => navigate(`/track/${emp.id}`)}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '48px 1fr 140px 120px 150px 120px 100px',
                  padding: '12px 16px', gap: 12, alignItems: 'center',
                  borderBottom: '1px solid var(--border-color)',
                  background: idx % 2 === 0 ? 'white' : '#fafafa',
                  cursor: 'pointer',
                  transition: 'background 0.1s'
                }}
                onMouseEnter={e => e.currentTarget.style.background = '#f1f5f9'}
                onMouseLeave={e => e.currentTarget.style.background = idx % 2 === 0 ? 'white' : '#fafafa'}
              >
                <span style={{ fontSize: 11, color: '#94a3b8', fontWeight: 600 }}>{String(idx + 1).padStart(2, '0')}</span>

                {/* Name */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{
                    width: 32, height: 32, borderRadius: 6, flexShrink: 0,
                    background: isOnline ? '#dbeafe' : '#f1f5f9',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    border: '1px solid',
                    borderColor: isOnline ? '#bfdbfe' : '#e2e8f0',
                    fontSize: 13, fontWeight: 700, color: isOnline ? '#2563eb' : '#64748b'
                  }}>
                    {emp.name.charAt(0).toUpperCase()}
                  </div>
                  <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>{emp.name}</span>
                </div>

                <span style={{ fontSize: 11, fontWeight: 700, color: '#4f46e5', fontFamily: 'monospace', letterSpacing: '0.02em' }}>@{emp.username}</span>

                {/* Status badge */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <div style={{ 
                    position: 'relative', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center' 
                  }}>
                    <span style={{ 
                      width: 8, height: 8, borderRadius: '50%', 
                      background: isOnline ? '#10b981' : '#94a3b8', 
                      flexShrink: 0 
                    }} />
                    {isOnline && (
                      <span style={{ 
                        position: 'absolute', width: 14, height: 14, borderRadius: '50%', 
                        background: '#10b981', opacity: 0.3, 
                        animation: 'ping 2s cubic-bezier(0, 0, 0.2, 1) infinite' 
                      }} />
                    )}
                  </div>
                  <span style={{ fontSize: 11, fontWeight: 700, color: isOnline ? '#059669' : '#64748b' }}>
                    {isOnline ? 'ONLINE' : 'OFFLINE'}
                  </span>
                </div>

                <span style={{ fontSize: 11, color: 'var(--text-secondary)', fontWeight: 500 }}>
                  {loc ? new Date(Number(loc.timestamp)).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—'}
                </span>

                <span style={{ fontSize: 11, color: 'var(--text-primary)', fontWeight: 700 }}>
                  {loc ? (
                    <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      {parseFloat(loc.speed || 0).toFixed(1)} <span style={{ fontSize: 9, color: '#94a3b8' }}>KM/H</span>
                    </span>
                  ) : '—'}
                </span>

                {/* Track button */}
                <button
                  onClick={e => { e.stopPropagation(); navigate(`/track/${emp.id}`); }}
                  style={{
                    fontSize: 10, fontWeight: 700, padding: '6px 10px',
                    borderRadius: 'var(--radius-sm)', cursor: 'pointer',
                    background: isOnline ? '#2563eb' : 'white',
                    color: isOnline ? 'white' : '#64748b',
                    border: `1px solid ${isOnline ? '#2563eb' : '#e2e8f0'}`,
                    display: 'flex', alignItems: 'center', gap: 6,
                    fontFamily: 'var(--font-roboto)',
                    transition: 'all 0.15s'
                  }}
                  onMouseEnter={e => {
                    if (isOnline) e.currentTarget.style.background = '#1d4ed8';
                    else e.currentTarget.style.background = '#f8fafc';
                  }}
                  onMouseLeave={e => {
                    if (isOnline) e.currentTarget.style.background = '#2563eb';
                    else e.currentTarget.style.background = 'white';
                  }}
                >
                  <MapPin size={11} /> TRACK
                </button>
              </div>
            );
          })
        )}
      </div>

      <style>{`
        @keyframes ping {
          75%, 100% {
            transform: scale(2);
            opacity: 0;
          }
        }
      `}</style>
    </div>
  );
}
