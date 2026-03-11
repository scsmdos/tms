import React, { useMemo } from 'react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar
} from 'recharts';
import { Users, Wifi, WifiOff, Activity } from 'lucide-react';

export default function Overview({ employees }) {
  const online = employees.filter(e => e.locations?.length > 0);
  const offline = employees.filter(e => !e.locations?.length);

  const activityData = useMemo(() => {
    return Array.from({ length: 13 }, (_, i) => {
      const h = i + 8;
      const active = Math.max(0, Math.floor(Math.random() * (online.length + 1)));
      return { time: `${h}:00`, Online: active, Offline: employees.length - active };
    });
  }, [employees.length, online.length]);

  const speedData = useMemo(() =>
    employees.map(e => ({
      name: e.name.split(' ')[0],
      speed: parseFloat(e.locations?.[0]?.speed || 0).toFixed(1)
    })), [employees]);

  const kpis = [
    { label: 'Total Employees', value: employees.length, icon: Users, color: '#2563eb', bg: '#2563eb', textC: '#fff' },
    { label: 'Online Now', value: online.length, icon: Wifi, color: '#059669', bg: '#059669', textC: '#fff' },
    { label: 'Offline', value: offline.length, icon: WifiOff, color: '#d97706', bg: '#d97706', textC: '#fff' },
  ];

  return (
    <div className="p-5 overflow-y-auto h-full" style={{ fontFamily: 'var(--font-roboto)', boxSizing: 'border-box' }}>

      {/* KPI Cards — colorful solid background */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, marginBottom: 16 }}>
        {kpis.map((k, i) => (
          <div key={i} style={{
            background: k.bg,
            borderRadius: 'var(--radius-sm)',
            padding: '14px 16px',
            display: 'flex',
            flexDirection: 'column',
            gap: 8
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: 10, fontWeight: 700, color: 'rgba(255,255,255,0.8)', textTransform: 'uppercase', letterSpacing: '0.07em' }}>{k.label}</span>
              <div style={{ background: 'rgba(255,255,255,0.2)', padding: 5, borderRadius: 4, display: 'flex' }}>
                <k.icon size={14} style={{ color: '#fff' }} />
              </div>
            </div>
            <p style={{ fontSize: 30, fontWeight: 800, color: k.textC, lineHeight: 1, margin: 0 }}>{k.value}</p>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 10, marginBottom: 10 }}>
        {/* Area Chart */}
        <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', padding: '12px 14px' }}>
          <p style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Hourly Activity</p>
          <ResponsiveContainer width="100%" height={150}>
            <AreaChart data={activityData} margin={{ top: 0, right: 0, left: -22, bottom: 0 }}>
              <defs>
                <linearGradient id="gOnline" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2563eb" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="time" tick={{ fontSize: 9, fill: '#94a3b8' }} />
              <YAxis tick={{ fontSize: 9, fill: '#94a3b8' }} allowDecimals={false} />
              <Tooltip contentStyle={{ fontSize: 11, borderRadius: 4, border: '1px solid #e2e8f0' }} />
              <Area type="monotone" dataKey="Online" stroke="#2563eb" fill="url(#gOnline)" strokeWidth={2} dot={false} />
              <Area type="monotone" dataKey="Offline" stroke="#cbd5e1" fill="transparent" strokeWidth={1.5} dot={false} strokeDasharray="4 4" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Status split */}
        <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', padding: '12px 14px' }}>
          <p style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 12, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Status Split</p>
          {[
            { label: 'Online', count: online.length, color: '#059669' },
            { label: 'Offline', count: offline.length, color: '#cbd5e1' },
          ].map(item => (
            <div key={item.label} style={{ marginBottom: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                <span style={{ fontSize: 11, color: 'var(--text-secondary)', fontWeight: 600 }}>{item.label}</span>
                <span style={{ fontSize: 11, color: 'var(--text-primary)', fontWeight: 700 }}>
                  {employees.length > 0 ? Math.round((item.count / employees.length) * 100) : 0}%
                </span>
              </div>
              <div style={{ height: 6, background: '#f1f5f9', borderRadius: 99, overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${employees.length > 0 ? (item.count / employees.length) * 100 : 0}%`, background: item.color, borderRadius: 99 }} />
              </div>
            </div>
          ))}

          <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: 12, marginTop: 4, display: 'flex', gap: 16 }}>
            <div>
              <p style={{ fontSize: 22, fontWeight: 800, color: '#059669', margin: 0 }}>{online.length}</p>
              <p style={{ fontSize: 10, color: 'var(--text-secondary)', margin: 0 }}>Active</p>
            </div>
            <div style={{ width: 1, background: 'var(--border-color)' }} />
            <div>
              <p style={{ fontSize: 22, fontWeight: 800, color: '#94a3b8', margin: 0 }}>{offline.length}</p>
              <p style={{ fontSize: 10, color: 'var(--text-secondary)', margin: 0 }}>Idle</p>
            </div>
          </div>
        </div>
      </div>

      {/* Speed Bar Chart */}
      <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', padding: '12px 14px' }}>
        <p style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Employee Speed Telemetry (km/h)</p>
        {speedData.length > 0 ? (
          <ResponsiveContainer width="100%" height={110}>
            <BarChart data={speedData} margin={{ top: 0, right: 0, left: -22, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#94a3b8' }} />
              <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} />
              <Tooltip contentStyle={{ fontSize: 11, borderRadius: 4, border: '1px solid #e2e8f0' }} />
              <Bar dataKey="speed" fill="#6366f1" radius={[3, 3, 0, 0]} maxBarSize={28} />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div style={{ height: 110, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <p style={{ fontSize: 12, color: 'var(--text-secondary)' }}>No telemetry data. Start tracking on the mobile app.</p>
          </div>
        )}
      </div>
    </div>
  );
}
