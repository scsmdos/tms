import React, { useState, useEffect, useCallback } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Overview from './pages/Overview';
import Employees from './pages/Employees';
import UserManagement from './pages/UserManagement';
import TrackingMap from './pages/TrackingMap';

export default function App() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState('');

  const fetchData = useCallback(() => {
    fetch(`${import.meta.env.VITE_API_URL}/dashboard-data`, { mode: 'cors' })
      .then(res => res.json())
      .then(data => {
        setEmployees(data);
        setLoading(false);
        setLastUpdated(new Date().toLocaleTimeString());
      })
      .catch(err => {
        console.error("Fetch error:", err);
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 10000);
    return () => clearInterval(interval);

  }, [fetchData]);

  return (
    <Router>
      <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', fontFamily: 'var(--font-roboto)' }}>
        <Sidebar />

        <div style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>
          <Header lastUpdated={lastUpdated} />

          <main style={{ flex: 1, overflow: 'hidden', background: 'var(--bg-app)' }}>
            <Routes>
              <Route path="/" element={<Overview employees={employees} loading={loading} />} />
              <Route path="/employees" element={<Employees employees={employees} loading={loading} />} />
              <Route path="/users" element={<UserManagement employees={employees} onRefresh={fetchData} />} />
              <Route path="/track/:id" element={<TrackingMap employees={employees} />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </div>
      </div>
    </Router>
  );
}
