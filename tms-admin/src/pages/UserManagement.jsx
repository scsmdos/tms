import React, { useState, useRef, useEffect } from 'react';
import { Trash2, Plus, X, Check, Users, ChevronDown, Edit2 } from 'lucide-react';

const API_BASE = import.meta.env.VITE_API_URL;

const inputStyle = {
  border: '1px solid var(--border-color)',
  borderRadius: 'var(--radius-sm)',
  padding: '7px 10px',
  fontSize: 12,
  fontFamily: 'var(--font-roboto)',
  color: 'var(--text-primary)',
  outline: 'none',
  width: '100%',
  background: '#fafafa',
  boxSizing: 'border-box'
};

const EMPTY_FORM = {
  name: '',
  username: '',
  password: '',
  center_name: '',
  designation: '',
  role: 'employee'
};

// ─────────────────────── Designation ComboBox ───────────────────────
const STORAGE_KEY = 'tms_designations';

function getStoredDesignations() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveDesignations(list) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

function DesignationCombo({ value, onChange }) {
  const [designations, setDesignations] = useState(getStoredDesignations);
  const [inputVal, setInputVal] = useState(value || '');
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  useEffect(() => {
    setInputVal(value || '');
  }, [value]);

  const filtered = designations.filter(d =>
    d.toLowerCase().includes(inputVal.toLowerCase())
  );

  useEffect(() => {
    const handler = e => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const select = (d) => {
    setInputVal(d);
    onChange(d);
    setOpen(false);
  };

  const handleInput = (e) => {
    setInputVal(e.target.value);
    onChange(e.target.value);
    setOpen(true);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const trimmed = inputVal.trim();
      if (!trimmed) return;
      const exists = designations.find(d => d.toLowerCase() === trimmed.toLowerCase());
      if (exists) {
        select(exists);
      } else {
        const updated = [...designations, trimmed];
        setDesignations(updated);
        saveDesignations(updated);
        select(trimmed);
      }
    }
    if (e.key === 'Escape') setOpen(false);
  };

  const handleCreate = () => {
    const trimmed = inputVal.trim();
    if (!trimmed) return;
    const exists = designations.find(d => d.toLowerCase() === trimmed.toLowerCase());
    if (exists) { select(exists); return; }
    const updated = [...designations, trimmed];
    setDesignations(updated);
    saveDesignations(updated);
    select(trimmed);
  };

  const showCreateOption = inputVal.trim() &&
    !designations.find(d => d.toLowerCase() === inputVal.trim().toLowerCase());

  return (
    <div ref={wrapRef} style={{ position: 'relative' }}>
      <label style={{
        fontSize: 10, fontWeight: 700, color: 'var(--text-secondary)',
        textTransform: 'uppercase', letterSpacing: '0.07em',
        display: 'block', marginBottom: 4
      }}>Designation</label>

      <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
        <input
          type="text"
          value={inputVal}
          onChange={handleInput}
          onFocus={() => setOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder="Type or select designation..."
          style={{ ...inputStyle, paddingRight: 30 }}
          autoComplete="off"
        />
        <ChevronDown
          size={13}
          onClick={() => setOpen(o => !o)}
          style={{
            position: 'absolute', right: 8, color: '#94a3b8',
            cursor: 'pointer', pointerEvents: 'auto',
            transform: open ? 'rotate(180deg)' : 'none',
            transition: 'transform 0.15s'
          }}
        />
      </div>

      {open && (
        <div style={{
          position: 'absolute', top: '100%', left: 0, right: 0, zIndex: 9999,
          background: 'white', border: '1px solid #bfdbfe',
          borderRadius: 'var(--radius-sm)', marginTop: 2,
          boxShadow: '0 4px 16px rgba(30,64,175,0.12)',
          maxHeight: 160, overflowY: 'auto',
          fontFamily: 'var(--font-roboto)'
        }}>
          {filtered.length > 0 && filtered.map(d => (
            <div
              key={d}
              onMouseDown={() => select(d)}
              style={{
                padding: '7px 12px', fontSize: 12, cursor: 'pointer',
                color: value === d ? '#1e40af' : 'var(--text-primary)',
                background: value === d ? '#eff6ff' : 'transparent',
                fontWeight: value === d ? 600 : 400,
                display: 'flex', alignItems: 'center', gap: 6
              }}
              onMouseEnter={e => e.currentTarget.style.background = '#f0f9ff'}
              onMouseLeave={e => e.currentTarget.style.background = value === d ? '#eff6ff' : 'transparent'}
            >
              {value === d && <Check size={11} color="#1e40af" />}
              {d}
            </div>
          ))}

          {showCreateOption && (
            <div
              onMouseDown={handleCreate}
              style={{
                padding: '7px 12px', fontSize: 12, cursor: 'pointer',
                color: '#1e40af', fontWeight: 600,
                borderTop: filtered.length > 0 ? '1px solid #e2e8f0' : 'none',
                display: 'flex', alignItems: 'center', gap: 6
              }}
              onMouseEnter={e => e.currentTarget.style.background = '#eff6ff'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
            >
              <Plus size={12} /> Create "{inputVal.trim()}"
            </div>
          )}

          {filtered.length === 0 && !showCreateOption && (
            <div style={{ padding: '10px 12px', fontSize: 11, color: '#94a3b8', textAlign: 'center' }}>
              Type to create a new designation
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─────────────────────── Modal ───────────────────────
function Modal({ onClose, onSuccess, editData = null }) {
  const [form, setForm] = useState(editData || EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const isEdit = !!editData;

  const handleChange = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async e => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const url = isEdit ? `${API_BASE}/users/${editData.id}` : `${API_BASE}/users`;
      const method = isEdit ? 'PUT' : 'POST';
      
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(form)
      });
      const data = await res.json();
      if (!res.ok) setError(data?.message || `Failed to ${isEdit ? 'update' : 'create'} user.`);
      else { onSuccess(); onClose(); }
    } catch {
      setError('Cannot reach server. Ensure Laravel is running.');
    } finally {
      setSaving(false);
    }
  };

  const fields = [
    { name: 'name', label: 'Full Name', type: 'text', placeholder: 'e.g. Ravi Kumar' },
    { name: 'username', label: 'Username', type: 'text', placeholder: 'e.g. ravikumar' },
    ...(!isEdit ? [{ name: 'password', label: 'Password', type: 'password', placeholder: 'Min. 6 characters' }] : []),
    { name: 'center_name', label: 'Center Name', type: 'text', placeholder: 'e.g. Delhi HQ' },
  ];

  return (
    <div onClick={onClose} style={{
      position: 'fixed', inset: 0,
      background: 'rgba(30,41,59,0.5)',
      zIndex: 999, display: 'flex', alignItems: 'center', justifyContent: 'center'
    }}>
      <div onClick={e => e.stopPropagation()} style={{
        background: 'white', borderRadius: 8, width: 520,
        boxShadow: '0 24px 60px rgba(0,0,0,0.15)', overflow: 'hidden',
        fontFamily: 'var(--font-roboto)'
      }}>
        <div style={{
          background: '#1e40af', padding: '16px 20px',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ background: 'rgba(255,255,255,0.15)', padding: 7, borderRadius: 6 }}>
              <Users size={16} style={{ color: '#bfdbfe' }} />
            </div>
            <div>
              <p style={{ color: 'white', fontSize: 13, fontWeight: 700, margin: 0 }}>
                {isEdit ? 'Update Employee' : 'Add New Employee'}
              </p>
              <p style={{ color: '#93c5fd', fontSize: 10, margin: '2px 0 0' }}>
                {isEdit ? 'Modify employee details below' : 'Fill all details to create an employee account'}
              </p>
            </div>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#93c5fd', padding: 4 }}>
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ padding: '18px 20px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px 16px', marginBottom: 14 }}>
            {fields.map(f => (
              <div key={f.name}>
                <label style={{
                  fontSize: 10, fontWeight: 700, color: 'var(--text-secondary)',
                  textTransform: 'uppercase', letterSpacing: '0.07em',
                  display: 'block', marginBottom: 4
                }}>{f.label}</label>
                <input
                  type={f.type}
                  name={f.name}
                  value={form[f.name] || ''}
                  onChange={handleChange}
                  placeholder={f.placeholder}
                  required={['name', 'username', 'password'].includes(f.name) && !isEdit}
                  style={inputStyle}
                />
              </div>
            ))}

            <DesignationCombo
              value={form.designation}
              onChange={val => setForm(p => ({ ...p, designation: val }))}
            />

            <div>
              <label style={{
                fontSize: 10, fontWeight: 700, color: 'var(--text-secondary)',
                textTransform: 'uppercase', letterSpacing: '0.07em',
                display: 'block', marginBottom: 4
              }}>Role</label>
              <select name="role" value={form.role} onChange={handleChange} style={inputStyle}>
                <option value="employee">Employee</option>
                <option value="admin">Admin</option>
              </select>
            </div>
          </div>

          {error && (
            <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 4, padding: '8px 12px', marginBottom: 12 }}>
              <p style={{ color: '#ef4444', fontSize: 11, margin: 0, fontWeight: 600 }}>{error}</p>
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, paddingTop: 12, borderTop: '1px solid var(--border-color)' }}>
            <button type="button" onClick={onClose} style={{
              background: 'var(--bg-app)', color: 'var(--text-secondary)',
              border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)',
              padding: '7px 16px', fontSize: 12, fontWeight: 600,
              cursor: 'pointer', fontFamily: 'var(--font-roboto)'
            }}>Cancel</button>

            <button type="submit" disabled={saving} style={{
              background: '#1e40af', color: 'white', border: 'none',
              borderRadius: 'var(--radius-sm)', padding: '7px 18px',
              fontSize: 12, fontWeight: 700, cursor: saving ? 'not-allowed' : 'pointer',
              fontFamily: 'var(--font-roboto)', display: 'flex', alignItems: 'center', gap: 6,
              opacity: saving ? 0.8 : 1
            }}>
              <Check size={13} /> {saving ? 'Saving...' : (isEdit ? 'Update Details' : 'Create Account')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─────────────────────── Main Page ───────────────────────
export default function UserManagement({ employees, onRefresh }) {
  const [modal, setModal] = useState({ open: false, data: null });
  const [deletingId, setDeletingId] = useState(null);

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this employee?')) return;
    setDeletingId(id);
    try {
      await fetch(`${API_BASE}/users/${id}`, { method: 'DELETE' });
      onRefresh();
    } finally {
      setDeletingId(null);
    }
  };

  const capitalize = (str) => str ? str.charAt(0).toUpperCase() + str.slice(1) : '—';

  // 1fr for each text column, fixed for Action
  const COLS = '1.2fr 1.2fr 1fr 1fr 0.8fr 100px';
  const HEAD = ['Full Name', 'Username', 'Center', 'Designation', 'Role', 'Action'];

  return (
    <div className="p-5 overflow-y-auto h-full" style={{ fontFamily: 'var(--font-roboto)' }}>
      {modal.open && (
        <Modal 
          editData={modal.data} 
          onClose={() => setModal({ open: false, data: null })} 
          onSuccess={onRefresh} 
        />
      )}

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <div>
          <h1 style={{ color: 'var(--text-primary)', fontSize: 15, fontWeight: 700, letterSpacing: '0.03em', margin: 0 }}>USER MANAGEMENT</h1>
        </div>
        <button onClick={() => setModal({ open: true, data: null })} style={{
          display: 'flex', alignItems: 'center', gap: 6,
          background: '#1e40af', color: 'white', border: 'none',
          borderRadius: 'var(--radius-sm)', padding: '8px 16px',
          fontSize: 12, fontWeight: 700, cursor: 'pointer', fontFamily: 'var(--font-roboto)'
        }}>
          <Plus size={14} /> Add Employee
        </button>
      </div>

      <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', overflow: 'auto' }}>
        <div style={{ display: 'grid', gridTemplateColumns: COLS, background: 'var(--bg-app)', borderBottom: '1px solid var(--border-color)', padding: '8px 14px', gap: 12, minWidth: 900 }}>
          {HEAD.map(h => (
            <span key={h} style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em', whiteSpace: 'nowrap' }}>{h}</span>
          ))}
        </div>

        {employees.length === 0 ? (
          <div style={{ padding: 40, textAlign: 'center', fontSize: 12, color: 'var(--text-secondary)' }}>
            No employees found. Click "Add Employee" to create one.
          </div>
        ) : (
          employees.map((emp, idx) => (
            <div key={emp.id} style={{
              display: 'grid', gridTemplateColumns: COLS,
              padding: '10px 14px', gap: 12, alignItems: 'center',
              borderBottom: '1px solid var(--border-color)',
              background: idx % 2 === 0 ? 'white' : '#fafafa',
              minWidth: 900
            }}>
              <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{emp.name}</span>
              <span style={{ fontSize: 11, color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{emp.username || '—'}</span>
              <span style={{ fontSize: 11, color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{emp.center_name || '—'}</span>
              <span style={{ fontSize: 11, color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{emp.designation || '—'}</span>
              
              {/* Professional Role - Capitalized, no background */}
              <span style={{
                fontSize: 11, fontWeight: 600,
                color: emp.role === 'admin' ? '#7c3aed' : '#2563eb',
                whiteSpace: 'nowrap'
              }}>{capitalize(emp.role)}</span>

              <div style={{ display: 'flex', gap: 6 }}>
                <button 
                  onClick={() => setModal({ open: true, data: emp })}
                  style={{
                    background: '#f8fafc', color: '#64748b', border: '1px solid #e2e8f0',
                    borderRadius: 3, padding: '5px', cursor: 'pointer'
                  }}
                  title="Edit"
                >
                  <Edit2 size={12} />
                </button>
                <button 
                  onClick={() => handleDelete(emp.id)} 
                  disabled={deletingId === emp.id} 
                  style={{
                    background: '#fff1f2', color: '#e11d48', border: '1px solid #fecdd3',
                    borderRadius: 3, padding: '5px', cursor: 'pointer'
                  }}
                  title="Delete"
                >
                  <Trash2 size={12} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
