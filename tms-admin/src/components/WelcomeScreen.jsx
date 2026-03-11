import React from 'react';
import { MapPin } from 'lucide-react';

export default function WelcomeScreen() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center theme-bg-app h-full">
      <div 
        style={{ borderRadius: 'var(--radius-md)' }} 
        className="theme-bg-surface p-8 shadow-sm border theme-border max-w-sm w-full text-center"
      >
        <div style={{ backgroundColor: 'var(--bg-app)', borderRadius: 'var(--radius-sm)' }} className="w-12 h-12 flex items-center justify-center mx-auto mb-4 border theme-border">
          <MapPin className="theme-text-secondary" size={20} />
        </div>
        
        <h2 className="text-[15px] font-bold theme-text-primary mb-2 tracking-wide">Workspace Map</h2>
        <p className="text-[12px] font-medium theme-text-secondary mb-0 leading-relaxed">Select an employee from the sidebar to view their live coordinates and telemetry data centrally.</p>
      </div>
    </div>
  );
}
