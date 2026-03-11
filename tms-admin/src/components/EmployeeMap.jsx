import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { Activity, AlertCircle } from 'lucide-react';
import L from 'leaflet';

import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';
let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

function FlyToController({ location }) {
  const map = useMap();
  useEffect(() => {
    if (location) {
      map.flyTo([location.latitude, location.longitude], 16, { duration: 0.8 });
    }
  }, [location, map]);
  return null;
}

export default function EmployeeMap({ employee }) {
  const loc = employee?.locations?.[0];

  if (!loc) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center theme-bg-app h-full">
        <div style={{ borderRadius: 'var(--radius-md)' }} className="theme-bg-surface p-6 shadow-sm border theme-border max-w-sm text-center">
          <AlertCircle size={24} className="mx-auto mb-3 theme-text-secondary" />
          <h3 className="text-[14px] font-bold theme-text-primary mb-1 tracking-wide">Offline Status</h3>
          <p className="text-[12px] font-medium theme-text-secondary">No recent geographic coordinates available for this user.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 relative h-full flex flex-col">
      <div 
        style={{ borderRadius: 'var(--radius-sm)' }}
        className="absolute top-3 left-1/2 -translate-x-1/2 z-[400] theme-bg-surface px-4 py-2 shadow-sm border theme-border flex items-center gap-2.5"
      >
        <span style={{ backgroundColor: 'var(--status-online)' }} className="w-1.5 h-1.5 rounded-full animate-pulse"></span>
        <p className="font-bold theme-text-primary text-[11px] tracking-widest uppercase">
          Tracking: {employee.name}
        </p>
      </div>

      <MapContainer 
        center={[loc.latitude, loc.longitude]} 
        zoom={16} 
        className="w-full h-full z-0"
        zoomControl={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://carto.com/">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/rastertiles/light_all/{z}/{x}/{y}{r}.png"
        />
        <FlyToController location={loc} />
        
        <Marker position={[loc.latitude, loc.longitude]}>
          <Popup>
            <div className="min-w-[150px]">
              <div className="border-b theme-border pb-1.5 mb-1.5">
                <strong className="text-[12px] theme-text-primary block font-bold tracking-wide">{employee.name}</strong>
                <span className="text-[9px] theme-text-secondary uppercase font-bold tracking-widest">{employee.employee_id}</span>
              </div>
              <div className="flex justify-between items-center text-[10px] theme-text-secondary font-medium">
                <span className="flex items-center gap-1"><Activity size={10} className="theme-text-accent"/> {parseFloat(loc.speed || 0).toFixed(1)} km/h</span>
                <span>{new Date(Number(loc.timestamp)).toLocaleTimeString()}</span>
              </div>
            </div>
          </Popup>
        </Marker>
      </MapContainer>
    </div>
  );
}
