import React, { useEffect, useState } from 'react';
import { useLms } from '../../context/LmsContext';
import type { DashboardStats } from '../../context/LmsContext';
import { BookOpen, Users, HelpCircle, AlertTriangle, DollarSign, Film, ArrowRight } from 'lucide-react';

export const Dashboard: React.FC = () => {
  const { currentUser, fetchDashboardStats, navigate } = useLms();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const getStats = async () => {
      const data = await fetchDashboardStats();
      if (data) {
        setStats(data);
      }
      setLoading(false);
    };
    getStats();
  }, [fetchDashboardStats]);

  const categoryRangeMap: Record<string, string> = {
    'Science': 'SC-B-000001 - SC-B-000004 | SC-M-000001 - SC-M-000004',
    'Economics': 'EC-B-000001 - EC-B-000004 | EC-M-000001 - EC-M-000004',
    'Fiction': 'FC-B-000001 - FC-B-000004 | FC-M-000001 - FC-M-000004',
    'Children': 'CH-B-000001 - CH-B-000004 | CH-M-000001 - CH-M-000004',
    'Personal Development': 'PD-B-000001 - PD-B-000004 | PD-M-000001 - PD-M-000004',
  };

  const getFullCategoryName = (code: string) => {
    const mapping: Record<string, string> = {
      'Science': 'Science',
      'Economics': 'Economics',
      'Fiction': 'Fiction',
      'Children': 'Children & Youth',
      'Personal Development': 'Personal Development',
    };
    return mapping[code] || code;
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
        <div style={{ color: 'var(--accent)', fontSize: '1.2rem', fontWeight: 500 }}>
          Synthesizing catalog insights...
        </div>
      </div>
    );
  }

  return (
    <div>
      <div style={{ marginBottom: '2.5rem' }}>
        <h1 style={{ fontSize: '2rem', fontFamily: 'var(--font-heading)', fontWeight: 700, marginBottom: '0.25rem' }}>
          Hello, {currentUser?.name || 'Librarian'}!
        </h1>
        <p style={{ color: 'var(--text-secondary)' }}>
          {currentUser?.is_admin
            ? 'Access all administrative workspaces, catalog databases, user privileges, and reports.'
            : 'Explore items availability, request new book issues, check return logs, and review outstanding reports.'}
        </p>
      </div>

      {/* Metrics Cards */}
      <div className="metrics-grid">
        <div className="metric-card info">
          <div className="metric-icon-wrapper">
            <BookOpen size={24} />
          </div>
          <div className="metric-details">
            <span className="metric-value">{stats?.total_books || 0}</span>
            <span className="metric-label">Books Cataloged</span>
          </div>
        </div>

        <div className="metric-card info" style={{ '--accent': 'var(--info)' } as React.CSSProperties}>
          <div className="metric-icon-wrapper" style={{ color: 'var(--info)', backgroundColor: 'var(--info-light)' }}>
            <Film size={24} />
          </div>
          <div className="metric-details">
            <span className="metric-value">{stats?.total_movies || 0}</span>
            <span className="metric-label">Movies Cataloged</span>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-icon-wrapper">
            <Users size={24} />
          </div>
          <div className="metric-details">
            <span className="metric-value">{stats?.total_members || 0}</span>
            <span className="metric-label">Active Members</span>
          </div>
        </div>

        <div className="metric-card warning">
          <div className="metric-icon-wrapper">
            <HelpCircle size={24} />
          </div>
          <div className="metric-details">
            <span className="metric-value">{stats?.active_issues || 0}</span>
            <span className="metric-label">Active Checkouts</span>
          </div>
        </div>

        <div className="metric-card danger">
          <div className="metric-icon-wrapper">
            <AlertTriangle size={24} />
          </div>
          <div className="metric-details">
            <span className="metric-value">{stats?.overdue_count || 0}</span>
            <span className="metric-label">Overdue Alerts</span>
          </div>
        </div>

        <div className="metric-card danger" style={{ '--accent': 'var(--danger)' } as React.CSSProperties}>
          <div className="metric-icon-wrapper" style={{ color: 'var(--danger)', backgroundColor: 'var(--danger-light)' }}>
            <DollarSign size={24} />
          </div>
          <div className="metric-details">
            <span className="metric-value">${stats?.pending_fines?.toFixed(2) || '0.00'}</span>
            <span className="metric-label">Outstanding Fines</span>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '2rem', marginTop: '2.5rem' }}>
        {/* Category Range Ledger */}
        <div className="glass-panel">
          <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span>📂</span> Category Serial Ranges Ledger
          </h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
            Auto-sequencing range ledger across physical categories:
          </p>

          <div className="categories-grid" style={{ gridTemplateColumns: '1fr', gap: '1rem' }}>
            {stats?.categories && Object.entries(stats.categories).map(([code, counts]) => (
              <div
                key={code}
                className="category-card"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  textAlign: 'left',
                  padding: '1rem'
                }}
              >
                <div>
                  <div className="category-name">{getFullCategoryName(code)}</div>
                  <div className="category-serial-range" style={{ fontSize: '0.75rem' }}>
                    {categoryRangeMap[code] || `${code}-(B/M)-000001 onwards`}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '1.5rem', textAlign: 'right' }}>
                  <div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Books</div>
                    <div style={{ fontWeight: 'bold', color: 'var(--text-primary)' }}>{counts.books}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Movies</div>
                    <div style={{ fontWeight: 'bold', color: 'var(--text-primary)' }}>{counts.movies}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Operations Guide */}
        <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span>🚀</span> Fast Action Center
            </h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
              Select a module or operational portal to continue library tasks:
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <button
                className="btn btn-secondary"
                style={{ justifyContent: 'space-between', padding: '0.85rem 1.25rem' }}
                onClick={() => navigate('transactions', 'availability')}
              >
                <span>🔍 Search Books/Movies Availability</span>
                <ArrowRight size={16} />
              </button>

              <button
                className="btn btn-secondary"
                style={{ justifyContent: 'space-between', padding: '0.85rem 1.25rem' }}
                onClick={() => navigate('transactions', 'issue')}
              >
                <span>📖 Issue Book / Movie Checkout</span>
                <ArrowRight size={16} />
              </button>

              <button
                className="btn btn-secondary"
                style={{ justifyContent: 'space-between', padding: '0.85rem 1.25rem' }}
                onClick={() => navigate('transactions', 'return')}
              >
                <span>↩️ Return Library Item / Log Check-in</span>
                <ArrowRight size={16} />
              </button>

              {currentUser?.is_admin && (
                <button
                  className="btn btn-secondary"
                  style={{ justifyContent: 'space-between', padding: '0.85rem 1.25rem' }}
                  onClick={() => navigate('maintenance')}
                >
                  <span>🛠️ Open Membership & Catalog Maintenance</span>
                  <ArrowRight size={16} />
                </button>
              )}
            </div>
          </div>

          <div
            style={{
              marginTop: '1.5rem',
              padding: '0.75rem',
              backgroundColor: 'var(--accent-light)',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border-color)',
              fontSize: '0.85rem',
              color: 'var(--text-secondary)',
              textAlign: 'center'
            }}
          >
            System Status: <strong>ONLINE</strong> | Server connection secure.
          </div>
        </div>
      </div>
    </div>
  );
};
