import React, { useState, useEffect } from 'react';
import { useLms } from '../../context/LmsContext';
import type { Item, Member, Transaction } from '../../context/LmsContext';
import { Search, Printer, AlertCircle } from 'lucide-react';

export const Reports: React.FC = () => {
  const { fetchItems, fetchMembers, fetchTransactions } = useLms();
  const [selectedReport, setSelectedReport] = useState<string>('books');

  // Reports data pools
  const [items, setItems] = useState<Item[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterQuery, setFilterQuery] = useState('');

  useEffect(() => {
    loadReportsData();
  }, [selectedReport]);

  const loadReportsData = async () => {
    setLoading(true);
    setFilterQuery('');
    
    if (selectedReport === 'books' || selectedReport === 'movies') {
      const data = await fetchItems();
      setItems(data);
    } else if (selectedReport === 'members') {
      const data = await fetchMembers();
      setMembers(data);
    } else {
      const data = await fetchTransactions();
      setTransactions(data);
    }
    setLoading(false);
  };

  const getFilteredData = () => {
    const query = filterQuery.toLowerCase().trim();
    if (!query) {
      if (selectedReport === 'books') return items.filter(i => i.type === 'Book');
      if (selectedReport === 'movies') return items.filter(i => i.type === 'Movie');
      if (selectedReport === 'members') return members;
      if (selectedReport === 'active_issues') return transactions.filter(t => t.status === 'Issued');
      if (selectedReport === 'overdue') {
        const today = new Date();
        today.setHours(0,0,0,0);
        return transactions.filter(t => t.status === 'Issued' && new Date(t.return_date) < today);
      }
      if (selectedReport === 'requests') return transactions.filter(t => t.status === 'Request');
      return [];
    }

    if (selectedReport === 'books') {
      return items.filter(
        (i) => i.type === 'Book' && (i.title.toLowerCase().includes(query) || i.creator.toLowerCase().includes(query) || i.serial_no.toLowerCase().includes(query))
      );
    }
    if (selectedReport === 'movies') {
      return items.filter(
        (i) => i.type === 'Movie' && (i.title.toLowerCase().includes(query) || i.creator.toLowerCase().includes(query) || i.serial_no.toLowerCase().includes(query))
      );
    }
    if (selectedReport === 'members') {
      return members.filter(
        (m) =>
          m.first_name.toLowerCase().includes(query) ||
          m.last_name.toLowerCase().includes(query) ||
          m.membership_id.toLowerCase().includes(query) ||
          m.aadhar_card_no.includes(query)
      );
    }
    if (selectedReport === 'active_issues') {
      return transactions.filter(
        (t) =>
          t.status === 'Issued' &&
          (t.item_title.toLowerCase().includes(query) ||
            t.item_serial_no.toLowerCase().includes(query) ||
            t.member_membership_id.toLowerCase().includes(query) ||
            t.member_name.toLowerCase().includes(query))
      );
    }
    if (selectedReport === 'overdue') {
      const today = new Date();
      today.setHours(0,0,0,0);
      return transactions.filter(
        (t) =>
          t.status === 'Issued' &&
          new Date(t.return_date) < today &&
          (t.item_title.toLowerCase().includes(query) ||
            t.item_serial_no.toLowerCase().includes(query) ||
            t.member_membership_id.toLowerCase().includes(query) ||
            t.member_name.toLowerCase().includes(query))
      );
    }
    if (selectedReport === 'requests') {
      return transactions.filter(
        (t) =>
          t.status === 'Request' &&
          (t.item_title.toLowerCase().includes(query) ||
            t.item_serial_no.toLowerCase().includes(query) ||
            t.member_membership_id.toLowerCase().includes(query))
      );
    }
    return [];
  };

  const getRunningOverdueDays = (returnDateStr: string) => {
    const today = new Date();
    today.setHours(0,0,0,0);
    const returnDate = new Date(returnDateStr);
    returnDate.setHours(0,0,0,0);
    const diff = today.getTime() - returnDate.getTime();
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
    return days > 0 ? days : 0;
  };

  const filteredData = getFilteredData();

  return (
    <div>
      <div style={{ marginBottom: '2.5rem' }}>
        <h1 style={{ fontSize: '2rem', fontFamily: 'var(--font-heading)', fontWeight: 700 }}>
          Library Reporting Center
        </h1>
        <p style={{ color: 'var(--text-secondary)' }}>
          Review catalog status, active membership listings, outstanding checkouts, and overdue ledgers.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '240px 1fr', gap: '2rem', alignItems: 'start' }}>
        {/* Reports Nav Panel */}
        <div className="glass-panel" style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
          <h4 style={{ padding: '0.5rem 0.75rem', fontSize: '0.85rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Choose Report
          </h4>
          
          <button
            className={`nav-item ${selectedReport === 'books' ? 'active' : ''}`}
            style={{ width: '100%', textAlign: 'left' }}
            onClick={() => setSelectedReport('books')}
          >
            📚 Master List of Books
          </button>
          
          <button
            className={`nav-item ${selectedReport === 'movies' ? 'active' : ''}`}
            style={{ width: '100%', textAlign: 'left' }}
            onClick={() => setSelectedReport('movies')}
          >
            🎬 Master List of Movies
          </button>
          
          <button
            className={`nav-item ${selectedReport === 'members' ? 'active' : ''}`}
            style={{ width: '100%', textAlign: 'left' }}
            onClick={() => setSelectedReport('members')}
          >
            💳 Members Registry
          </button>
          
          <button
            className={`nav-item ${selectedReport === 'active_issues' ? 'active' : ''}`}
            style={{ width: '100%', textAlign: 'left' }}
            onClick={() => setSelectedReport('active_issues')}
          >
            📖 Active Issued Items
          </button>
          
          <button
            className={`nav-item ${selectedReport === 'overdue' ? 'active' : ''}`}
            style={{ width: '100%', textAlign: 'left' }}
            onClick={() => setSelectedReport('overdue')}
          >
            ⚠️ Overdue Checkouts
          </button>
          
          <button
            className={`nav-item ${selectedReport === 'requests' ? 'active' : ''}`}
            style={{ width: '100%', textAlign: 'left' }}
            onClick={() => setSelectedReport('requests')}
          >
            🕒 Reservation Requests
          </button>
        </div>

        {/* Reports Table Display */}
        <div className="glass-panel" style={{ minHeight: '400px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
            <h3 style={{ fontSize: '1.25rem', textTransform: 'capitalize' }}>
              {selectedReport.replace('_', ' ')} Report Ledger
            </h3>
            
            <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
              <div style={{ position: 'relative' }}>
                <Search size={16} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input
                  type="text"
                  className="form-control"
                  style={{ paddingLeft: '32px', fontSize: '0.85rem', width: '220px' }}
                  placeholder="Filter records..."
                  value={filterQuery}
                  onChange={(e) => setFilterQuery(e.target.value)}
                />
              </div>

              <button className="btn btn-secondary btn-sm" onClick={() => window.print()}>
                <Printer size={16} /> Print
              </button>
            </div>
          </div>

          {loading ? (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '200px' }}>
              <div style={{ color: 'var(--accent)', fontSize: '1rem' }}>Compiling ledger balances...</div>
            </div>
          ) : filteredData.length === 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '200px', color: 'var(--text-muted)' }}>
              <AlertCircle size={32} style={{ marginBottom: '0.5rem' }} />
              <div>No records found in this report query.</div>
            </div>
          ) : (
            <div className="table-responsive">
              {selectedReport === 'books' && (
                <table className="table">
                  <thead>
                    <tr>
                      <th>Serial No</th>
                      <th>Title Name</th>
                      <th>Author</th>
                      <th>Category</th>
                      <th>Status</th>
                      <th>Cost</th>
                      <th>Procurement Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(filteredData as Item[]).map((i) => (
                      <tr key={i.id}>
                        <td><strong>{i.serial_no}</strong></td>
                        <td>{i.title}</td>
                        <td>{i.creator}</td>
                        <td>{i.category}</td>
                        <td>
                          <span className={`badge badge-${i.status === 'Available' ? 'success' : 'danger'}`}>
                            {i.status}
                          </span>
                        </td>
                        <td>${i.cost.toFixed(2)}</td>
                        <td>{i.procurement_date}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              {selectedReport === 'movies' && (
                <table className="table">
                  <thead>
                    <tr>
                      <th>Serial No</th>
                      <th>Title Name</th>
                      <th>Director</th>
                      <th>Category</th>
                      <th>Status</th>
                      <th>Cost</th>
                      <th>Procurement Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(filteredData as Item[]).map((i) => (
                      <tr key={i.id}>
                        <td><strong>{i.serial_no}</strong></td>
                        <td>{i.title}</td>
                        <td>{i.creator}</td>
                        <td>{i.category}</td>
                        <td>
                          <span className={`badge badge-${i.status === 'Available' ? 'success' : 'danger'}`}>
                            {i.status}
                          </span>
                        </td>
                        <td>${i.cost.toFixed(2)}</td>
                        <td>{i.procurement_date}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              {selectedReport === 'members' && (
                <table className="table">
                  <thead>
                    <tr>
                      <th>Membership ID</th>
                      <th>Name</th>
                      <th>Phone</th>
                      <th>Address</th>
                      <th>Aadhaar</th>
                      <th>Start Date</th>
                      <th>End Date</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(filteredData as Member[]).map((m) => (
                      <tr key={m.id}>
                        <td><strong>{m.membership_id}</strong></td>
                        <td>{m.first_name} {m.last_name}</td>
                        <td>{m.contact_phone}</td>
                        <td>{m.contact_address}</td>
                        <td>{m.aadhar_card_no}</td>
                        <td>{m.start_date}</td>
                        <td>{m.end_date}</td>
                        <td>
                          <span className={`badge badge-${m.status === 'Active' ? 'success' : 'danger'}`}>
                            {m.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              {selectedReport === 'active_issues' && (
                <table className="table">
                  <thead>
                    <tr>
                      <th>Serial No</th>
                      <th>Item Title</th>
                      <th>Borrower ID</th>
                      <th>Borrower Name</th>
                      <th>Issue Date</th>
                      <th>Expected Return Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(filteredData as Transaction[]).map((t) => (
                      <tr key={t.id}>
                        <td><strong>{t.item_serial_no}</strong></td>
                        <td>{t.item_title}</td>
                        <td><strong>{t.member_membership_id}</strong></td>
                        <td>{t.member_name}</td>
                        <td>{t.issue_date}</td>
                        <td>{t.return_date}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              {selectedReport === 'overdue' && (
                <table className="table">
                  <thead>
                    <tr>
                      <th>Serial No</th>
                      <th>Item Title</th>
                      <th>Borrower ID</th>
                      <th>Borrower Name</th>
                      <th>Expected Return Date</th>
                      <th>Days Overdue</th>
                      <th>Accrued Fine</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(filteredData as Transaction[]).map((t) => {
                      const days = getRunningOverdueDays(t.return_date);
                      return (
                        <tr key={t.id} style={{ backgroundColor: 'var(--danger-light)' }}>
                          <td><strong>{t.item_serial_no}</strong></td>
                          <td>{t.item_title}</td>
                          <td><strong>{t.member_membership_id}</strong></td>
                          <td>{t.member_name}</td>
                          <td>{t.return_date}</td>
                          <td style={{ color: 'var(--danger)', fontWeight: 'bold' }}>{days} days</td>
                          <td style={{ color: 'var(--danger)', fontWeight: 'bold' }}>${(days * 1.0).toFixed(2)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}

              {selectedReport === 'requests' && (
                <table className="table">
                  <thead>
                    <tr>
                      <th>Membership ID</th>
                      <th>Requested Book/Movie</th>
                      <th>Request Date</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(filteredData as Transaction[]).map((t) => (
                      <tr key={t.id}>
                        <td><strong>{t.member_membership_id}</strong></td>
                        <td>{t.item_title} ({t.item_serial_no})</td>
                        <td>{t.issue_date}</td>
                        <td><span className="badge badge-warning">{t.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
