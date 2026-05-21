import React, { useState } from 'react';
import { useLms } from '../../context/LmsContext';
import { BookOpen, Lock, User, Eye, EyeOff } from 'lucide-react';

export const Login: React.FC = () => {
  const { login, loading } = useLms();
  const [role, setRole] = useState<'admin' | 'user'>('admin');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [validationError, setValidationError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError('');

    if (!username.trim() || !password.trim()) {
      setValidationError('Please enter both User ID and Password.');
      return;
    }

    // Spec validation: Must match adm / adm or user / user for simplicity, but backend resolves seed data
    if (role === 'admin' && username.toLowerCase() !== 'adm') {
      setValidationError('Invalid credentials for Admin login.');
      return;
    }
    if (role === 'user' && username.toLowerCase() !== 'user') {
      setValidationError('Invalid credentials for Standard User login.');
      return;
    }

    const success = await login(username, password);
    if (!success) {
      setValidationError('Access Denied. Check your user ID and password.');
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <div className="login-logo-wrapper">
            <BookOpen size={28} />
          </div>
          <h1 className="login-title">AURA LIBRARY</h1>
          <p className="login-subtitle">LMS Interactive Management System</p>
        </div>

        <div className="toggle-tabs">
          <div
            className={`toggle-tab ${role === 'admin' ? 'active' : ''}`}
            onClick={() => {
              setRole('admin');
              setUsername('adm');
              setPassword('');
              setValidationError('');
            }}
          >
            Admin Portal
          </div>
          <div
            className={`toggle-tab ${role === 'user' ? 'active' : ''}`}
            onClick={() => {
              setRole('user');
              setUsername('user');
              setPassword('');
              setValidationError('');
            }}
          >
            Standard User
          </div>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          {validationError && (
            <div
              style={{
                backgroundColor: 'var(--danger-light)',
                color: 'var(--danger)',
                border: '1px solid var(--danger)',
                borderRadius: 'var(--radius-sm)',
                padding: '0.75rem',
                fontSize: '0.85rem',
                marginBottom: '1.25rem',
                textAlign: 'center',
                fontWeight: 500,
              }}
            >
              {validationError}
            </div>
          )}

          <div className="form-group">
            <label className="form-label" htmlFor="username">
              User ID
            </label>
            <div style={{ position: 'relative' }}>
              <span
                style={{
                  position: 'absolute',
                  left: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--text-muted)',
                }}
              >
                <User size={18} />
              </span>
              <input
                id="username"
                type="text"
                className="form-control"
                style={{ paddingLeft: '38px' }}
                placeholder={role === 'admin' ? 'Enter "adm"' : 'Enter "user"'}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                disabled={loading}
              />
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: '2rem' }}>
            <label className="form-label" htmlFor="password">
              Password
            </label>
            <div style={{ position: 'relative' }}>
              <span
                style={{
                  position: 'absolute',
                  left: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--text-muted)',
                }}
              >
                <Lock size={18} />
              </span>
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                className="form-control"
                style={{ paddingLeft: '38px', paddingRight: '40px' }}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
              />
              <button
                type="button"
                style={{
                  position: 'absolute',
                  right: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  color: 'var(--text-muted)',
                  cursor: 'pointer',
                }}
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', padding: '0.8rem' }}
            disabled={loading}
          >
            {loading ? 'Authenticating...' : `Access ${role === 'admin' ? 'Admin Hub' : 'User Lounge'}`}
          </button>
        </form>
      </div>
    </div>
  );
};
