import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup, useMap, Polyline, Circle, LayersControl } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { ArrowLeft, Activity, Clock, Gauge, AlertCircle, Map as MapIcon, Battery, Satellite, Info } from 'lucide-react';
import L from 'leaflet';
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

// Fix default icon
L.Marker.prototype.options.icon = L.icon({
  iconUrl: icon, shadowUrl: iconShadow, iconAnchor: [12, 41]
});

function FlyTo({ lat, lng }) {
  const map = useMap();
  useEffect(() => {
    if (lat && lng) {
      map.flyTo([lat, lng], 16, { duration: 1.5 });
    }
  }, [lat, lng, map]);
  return null;
}

export default function TrackingMap({ employees }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const employee = employees.find(e => String(e.id) === String(id));
  
  const [history, setHistory] = useState([]);
  const [stays, setStays] = useState([]);
  const [route, setRoute] = useState([]);

  const fetchHistory = useCallback(() => {
    if (!id) return;
    fetch(`${import.meta.env.VITE_API_URL}/employee-history/${id}`)
      .then(res => res.json())
      .then(data => {
        setHistory(data);
        const path = data.map(l => [l.latitude, l.longitude]);
        setRoute(path);
        detectStays(data);
      })
      .catch(err => console.error("History fetch error:", err));
  }, [id]);

  useEffect(() => {
    fetchHistory();
    const interval = setInterval(fetchHistory, 10000);
    return () => clearInterval(interval);
  }, [fetchHistory]);

  const detectStays = (locs) => {
    if (locs.length < 2) return;
    const detectedStays = [];
    let stayStart = locs[0];
    
    for (let i = 1; i < locs.length; i++) {
      const current = locs[i];
      const distance = getDistance(stayStart.latitude, stayStart.longitude, current.latitude, current.longitude);
      const timeDiff = (current.timestamp - stayStart.timestamp) / 60000; // in minutes

      if (distance > 0.02) { // 20 meters
        if (timeDiff >= 2) {
          detectedStays.push({
            lat: stayStart.latitude,
            lng: stayStart.longitude,
            duration: Math.round(timeDiff),
            startTime: new Date(Number(stayStart.timestamp)).toLocaleTimeString(),
            endTime: new Date(Number(current.timestamp)).toLocaleTimeString()
          });
        }
        stayStart = current;
      }
    }
    setStays(detectedStays);
  };

  const getDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371; // km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
              Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  const loc = history[history.length - 1];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', fontFamily: 'var(--font-roboto)' }}>
      {/* Top Bar */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 16px', height: 46, background: 'var(--bg-surface)',
        borderBottom: '1px solid var(--border-color)', flexShrink: 0, zIndex: 10
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button
            onClick={() => navigate('/employees')}
            style={{
              display: 'flex', alignItems: 'center', gap: 6,
              background: 'var(--bg-app)', border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius-sm)', padding: '5px 10px',
              fontSize: 11, fontWeight: 600, color: 'var(--text-secondary)',
              cursor: 'pointer', fontFamily: 'var(--font-roboto)'
            }}
          >
            <ArrowLeft size={13} /> Back
          </button>

          {employee && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{
                width: 28, height: 28, borderRadius: 4,
                background: loc ? '#eff6ff' : '#f8fafc',
                border: '1px solid var(--border-color)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 11, fontWeight: 700, color: loc ? '#2563eb' : '#94a3b8'
              }}>
                {employee.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <p style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>{employee.name}</p>
                <p style={{ fontSize: 10, color: 'var(--text-secondary)', margin: 0, fontWeight: 600 }}>@{employee.username}</p>
              </div>
            </div>
          )}
        </div>

        {employee && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
              <span style={{ 
                width: 7, height: 7, borderRadius: '50%', 
                background: employee.status === 'ONLINE' ? '#10b981' : '#94a3b8', 
                display: 'inline-block', 
                animation: employee.status === 'ONLINE' ? 'pulse 2s infinite' : 'none' 
              }} />
              <span style={{ 
                fontSize: 10, fontWeight: 700, 
                color: employee.status === 'ONLINE' ? '#10b981' : '#94a3b8', 
                textTransform: 'uppercase' 
              }}>{employee.status || 'OFFLINE'}</span>
            </div>

            {loc && [
              { icon: Gauge, label: 'Speed', value: `${parseFloat(loc.speed || 0).toFixed(1)} km/h` },
              { icon: Battery, label: 'Battery', value: `${loc.battery_level || '--'}%` },
              { icon: Clock, label: 'Last Update', value: new Date(Number(loc.timestamp)).toLocaleTimeString() },
            ].map(s => (
              <div key={s.label} style={{
                display: 'flex', alignItems: 'center', gap: 6,
                padding: '4px 10px', background: 'var(--bg-app)',
                border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)'
              }}>
                <s.icon size={12} style={{ color: 'var(--text-secondary)' }} />
                <div>
                  <p style={{ margin: 0, fontSize: 9, color: 'var(--text-secondary)', textTransform: 'uppercase', fontWeight: 700 }}>{s.label}</p>
                  <p style={{ margin: 0, fontSize: 11, fontWeight: 700, color: 'var(--text-primary)' }}>{s.value}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Map or Offline */}
      {!employee ? (
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-app)' }}>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Employee not found.</p>
        </div>
      ) : history.length === 0 ? (
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-app)', flexDirection: 'column', gap: 12 }}>
          <div style={{
            background: 'var(--bg-surface)', border: '1px solid var(--border-color)',
            borderRadius: 'var(--radius-sm)', padding: '28px 40px', textAlign: 'center', maxWidth: 340
          }}>
            <AlertCircle size={28} style={{ color: '#94a3b8', display: 'block', margin: '0 auto 10px' }} />
            <p style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)', margin: '0 0 6px' }}>
              {employee.status === 'ONLINE' ? 'Waiting for Live Location...' : 'Currently Offline'}
            </p>
            <p style={{ fontSize: 12, color: 'var(--text-secondary)', margin: 0 }}>
              {employee.status === 'ONLINE' ? 'User is active. Receiving first GPS points.' : 'Ask the employee to start their shift from the mobile app.'}
            </p>
          </div>
        </div>
      ) : (
        <div style={{ flex: 1, position: 'relative' }}>
          <MapContainer
            center={[loc.latitude, loc.longitude]}
            zoom={16}
            style={{ width: '100%', height: '100%' }}
          >
            <LayersControl position="topright">
              <LayersControl.BaseLayer checked name="Google Standard">
                <TileLayer url="https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}" attribution="&copy; Google Maps" />
              </LayersControl.BaseLayer>
              <LayersControl.BaseLayer name="Google Satellite">
                <TileLayer url="https://mt1.google.com/vt/lyrs=s&x={x}&y={y}&z={z}" attribution="&copy; Google Maps" />
              </LayersControl.BaseLayer>
              <LayersControl.BaseLayer name="Google Hybrid">
                <TileLayer url="https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}" attribution="&copy; Google Maps" />
              </LayersControl.BaseLayer>
              <LayersControl.Overlay name="Google Traffic">
                <TileLayer url="https://mt1.google.com/vt/lyrs=m,traffic&x={x}&y={y}&z={z}" attribution="&copy; Google Maps" />
              </LayersControl.Overlay>
            </LayersControl>

            <FlyTo lat={loc.latitude} lng={loc.longitude} />
            
            <Polyline positions={route} color="#2563eb" weight={5} opacity={0.8} />

            {stays.map((stay, idx) => (
              <Circle 
                key={idx}
                center={[stay.lat, stay.lng]}
                radius={20}
                pathOptions={{ color: '#ef4444', fillColor: '#ef4444', fillOpacity: 0.4 }}
              >
                <Popup>
                  <div style={{ minWidth: 140 }}>
                    <p style={{ fontWeight: 800, fontSize: 10, color: '#ef4444', marginBottom: 4 }}>STOP DETECTED</p>
                    <p style={{ fontSize: 14, fontWeight: 700, margin: '0 0 4px' }}>{stay.duration} Minutes</p>
                    <p style={{ fontSize: 10, color: '#64748b', margin: 0 }}>{stay.startTime} - {stay.endTime}</p>
                  </div>
                </Popup>
              </Circle>
            ))}

            <Marker position={[loc.latitude, loc.longitude]}>
              <Popup>
                <div style={{ minWidth: 160 }}>
                  <p style={{ fontWeight: 700, fontSize: 13, margin: '0 0 4px' }}>{employee.name}</p>
                  <p style={{ fontSize: 11, color: '#6366f1', fontWeight: 700, margin: '0 0 8px' }}>@{employee.username}</p>
                  <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: 8, display: 'flex', justifyContent: 'space-between', fontSize: 11 }}>
                    <span>Speed: {parseFloat(loc.speed || 0).toFixed(1)} km/h</span>
                    <span>Bat: {loc.battery_level || '--'}%</span>
                  </div>
                </div>
              </Popup>
            </Marker>
          </MapContainer>
        </div>
      )}
      <style>{`
        @keyframes pulse {
          0% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.5); opacity: 0.5; }
          100% { transform: scale(1); opacity: 1; }
        }
        .leaflet-container { font-family: var(--font-roboto) !important; }
      `}</style>
    </div>
  );
}
