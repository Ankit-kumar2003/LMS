import React, { useState, useEffect } from 'react';
import { useLms } from '../../context/LmsContext';
import type { Item, Member, Transaction } from '../../context/LmsContext';
import { Search, CheckCircle, DollarSign, AlertTriangle } from 'lucide-react';

export const Transactions: React.FC = () => {
  const {
    fetchItems,
    fetchMembers,
    issueBook,
    returnBook,
    payFine,
    fetchActiveIssues,
    selectedItemForIssue,
    setSelectedItemForIssue,
  } = useLms();

  const [activeSubTab, setActiveSubTab] = useState<'availability' | 'issue' | 'return' | 'pay_fine'>('availability');

  // Load context selection if user redirected from search
  useEffect(() => {
    if (selectedItemForIssue) {
      setActiveSubTab('issue');
      setIssueForm((prev) => ({
        ...prev,
        item_id: selectedItemForIssue.id,
      }));
    }
  }, [selectedItemForIssue]);

  // General lists
  const [itemsList, setItemsList] = useState<Item[]>([]);
  const [membersList, setMembersList] = useState<Member[]>([]);
  const [activeIssuesList, setActiveIssuesList] = useState<Transaction[]>([]);

  useEffect(() => {
    loadBaseData();
  }, [activeSubTab]);

  const loadBaseData = async () => {
    const items = await fetchItems();
    setItemsList(items);
    
    const members = await fetchMembers();
    setMembersList(members.filter(m => m.status === 'Active'));

    const issues = await fetchActiveIssues();
    setActiveIssuesList(issues);
  };

  // ─── AVAILABILITY STATE ─────────────────────────────────────────
  const [searchTitle, setSearchTitle] = useState('');
  const [searchAuthor, setSearchAuthor] = useState('');
  const [searchAlert, setSearchAlert] = useState('');
  const [searchResults, setSearchResults] = useState<Item[]>([]);
  const [selectedSearchItemId, setSelectedSearchItemId] = useState<number | null>(null);

  const handleSearchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSearchAlert('');
    setSearchResults([]);

    if (!searchTitle.trim() && !searchAuthor.trim()) {
      setSearchAlert('Please enter a Book Name or Author to search.');
      return;
    }

    const filters: Record<string, string> = {};
    if (searchTitle) filters.title = searchTitle;
    if (searchAuthor) filters.creator = searchAuthor;

    const data = await fetchItems(filters);
    setSearchResults(data);
  };

  const handleSearchIssueSubmit = () => {
    if (!selectedSearchItemId) return;
    const selectedItem = searchResults.find(r => r.id === selectedSearchItemId);
    if (selectedItem) {
      if (selectedItem.status !== 'Available') {
        setSearchAlert('Selected item is currently issued out.');
        return;
      }
      setSelectedItemForIssue(selectedItem);
    }
  };

  // ─── ISSUE STATE ────────────────────────────────────────────────
  const [issueForm, setIssueForm] = useState({
    item_id: 0,
    member_id: 0,
    issue_date: new Date().toISOString().split('T')[0],
    return_date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    remarks: '',
  });

  const handleIssueSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!issueForm.item_id || !issueForm.member_id) {
      alert('Please select both a Member and a Book/Movie.');
      return;
    }

    const res = await issueBook(
      issueForm.item_id,
      issueForm.member_id,
      issueForm.issue_date,
      issueForm.return_date,
      issueForm.remarks
    );

    if (res) {
      setSelectedItemForIssue(null);
      setIssueForm({
        item_id: 0,
        member_id: 0,
        issue_date: new Date().toISOString().split('T')[0],
        return_date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        remarks: '',
      });
      loadBaseData();
    }
  };

  // ─── RETURN STATE ───────────────────────────────────────────────
  const [returnTxId, setReturnTxId] = useState<number>(0);
  const [actualReturnDate, setActualReturnDate] = useState(new Date().toISOString().split('T')[0]);
  const [returnRemarks, setReturnRemarks] = useState('');
  const [selectedReturnTx, setSelectedReturnTx] = useState<Transaction | null>(null);
  const [runningFine, setRunningFine] = useState(0);

  useEffect(() => {
    if (returnTxId) {
      const tx = activeIssuesList.find((t) => t.id === returnTxId);
      if (tx) {
        setSelectedReturnTx(tx);
        calculateFine(tx, actualReturnDate);
      }
    } else {
      setSelectedReturnTx(null);
      setRunningFine(0);
    }
  }, [returnTxId, actualReturnDate, activeIssuesList]);

  const calculateFine = (tx: Transaction, returnDateStr: string) => {
    const returnDate = new Date(tx.return_date);
    const actualDate = new Date(returnDateStr);
    
    // Set hours to 0 to compare exact days
    returnDate.setHours(0,0,0,0);
    actualDate.setHours(0,0,0,0);

    const diffTime = actualDate.getTime() - returnDate.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays > 0) {
      setRunningFine(diffDays * 1.00); // Spec: $1.00 per day fine
    } else {
      setRunningFine(0);
    }
  };

  const handleReturnSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!returnTxId) return;

    const res = await returnBook(returnTxId, actualReturnDate, returnRemarks);
    if (res) {
      // If a fine was calculated, automatically switch to pay fine desk
      if (res.fine_calculated > 0 && !res.fine_paid) {
        setActiveSubTab('pay_fine');
        setFineTxId(res.id);
      } else {
        setReturnTxId(0);
        setReturnRemarks('');
        loadBaseData();
      }
    }
  };

  // ─── PAY FINE STATE ─────────────────────────────────────────────
  const [fineTxId, setFineTxId] = useState<number>(0);
  const [unpaidFinesList, setUnpaidFinesList] = useState<Transaction[]>([]);
  const [selectedFineTx, setSelectedFineTx] = useState<Transaction | null>(null);

  useEffect(() => {
    loadUnpaidFines();
  }, [activeSubTab]);

  const loadUnpaidFines = async () => {
    const res = await fetch('/api/transactions/');
    const allTxs: Transaction[] = await res.json().catch(() => []);
    const unpaid = allTxs.filter((t) => t.fine_calculated > 0 && !t.fine_paid);
    setUnpaidFinesList(unpaid);
  };

  useEffect(() => {
    if (fineTxId) {
      const tx = unpaidFinesList.find((t) => t.id === fineTxId);
      if (tx) setSelectedFineTx(tx);
    } else {
      setSelectedFineTx(null);
    }
  }, [fineTxId, unpaidFinesList]);

  const handlePayFineSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fineTxId) return;

    const res = await payFine(fineTxId);
    if (res) {
      setFineTxId(0);
      loadUnpaidFines();
      loadBaseData();
    }
  };

  return (
    <div>
      <div style={{ marginBottom: '2.5rem' }}>
        <h1 style={{ fontSize: '2rem', fontFamily: 'var(--font-heading)', fontWeight: 700 }}>
          Library Operations Desk
        </h1>
        <p style={{ color: 'var(--text-secondary)' }}>
          Check items availability, issue checkouts, return borrowed items, and clear fines.
        </p>
      </div>

      {/* Operation Tabs */}
      <div className="toggle-tabs" style={{ maxWidth: '750px', marginBottom: '2rem' }}>
        <div
          className={`toggle-tab ${activeSubTab === 'availability' ? 'active' : ''}`}
          onClick={() => setActiveSubTab('availability')}
        >
          🔍 Book Availability
        </div>
        <div
          className={`toggle-tab ${activeSubTab === 'issue' ? 'active' : ''}`}
          onClick={() => setActiveSubTab('issue')}
        >
          📖 Issue Book / Movie
        </div>
        <div
          className={`toggle-tab ${activeSubTab === 'return' ? 'active' : ''}`}
          onClick={() => setActiveSubTab('return')}
        >
          ↩️ Return Book / Movie
        </div>
        <div
          className={`toggle-tab ${activeSubTab === 'pay_fine' ? 'active' : ''}`}
          onClick={() => setActiveSubTab('pay_fine')}
        >
          💳 Pay Fine Terminal
        </div>
      </div>

      {/* TAB AVAILABILITY */}
      {activeSubTab === 'availability' && (
        <div className="glass-panel">
          <h3 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>Search Book or Movie Availability</h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
            Enter a book title, movie name, or author/director to query the catalog databases:
          </p>

          <form onSubmit={handleSearchSubmit} style={{ marginBottom: '2rem' }}>
            {searchAlert && (
              <div
                style={{
                  backgroundColor: 'var(--danger-light)',
                  color: 'var(--danger)',
                  border: '1px solid var(--danger)',
                  borderRadius: 'var(--radius-sm)',
                  padding: '0.75rem',
                  fontSize: '0.85rem',
                  marginBottom: '1.25rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  fontWeight: 500,
                }}
              >
                <AlertTriangle size={16} /> {searchAlert}
              </div>
            )}

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Book or Movie Name</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. A Brief History of Time, Inception..."
                  value={searchTitle}
                  onChange={(e) => setSearchTitle(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Author or Director</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. Carl Sagan, Christopher Nolan..."
                  value={searchAuthor}
                  onChange={(e) => setSearchAuthor(e.target.value)}
                />
              </div>
            </div>

            <button type="submit" className="btn btn-primary" style={{ marginTop: '0.5rem' }}>
              <Search size={16} /> Search Inventory
            </button>
          </form>

          {/* Results Grid */}
          {searchResults.length > 0 && (
            <div>
              <h4 style={{ marginBottom: '1rem' }}>Search Results Grid</h4>
              <div className="table-responsive" style={{ border: '1px solid var(--border-color)', marginBottom: '1.5rem' }}>
                <table className="table">
                  <thead>
                    <tr>
                      <th>Serial Number</th>
                      <th>Title Name</th>
                      <th>Author/Creator</th>
                      <th>Category</th>
                      <th>Type</th>
                      <th>Available Status</th>
                      <th>Select to Issue</th>
                    </tr>
                  </thead>
                  <tbody>
                    {searchResults.map((item) => (
                      <tr key={item.id}>
                        <td><strong>{item.serial_no}</strong></td>
                        <td>{item.title}</td>
                        <td>{item.creator}</td>
                        <td>{item.category}</td>
                        <td><span className="badge badge-info">{item.type}</span></td>
                        <td>
                          <span className={`badge badge-${item.status === 'Available' ? 'success' : 'danger'}`}>
                            {item.status === 'Available' ? 'Y' : 'N'}
                          </span>
                        </td>
                        <td>
                          <input
                            type="radio"
                            name="selected_search_item"
                            className="radio-input"
                            style={{ margin: '0 auto' }}
                            disabled={item.status !== 'Available'}
                            checked={selectedSearchItemId === item.id}
                            onChange={() => setSelectedSearchItemId(item.id)}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <button
                className="btn btn-primary"
                disabled={!selectedSearchItemId}
                onClick={handleSearchIssueSubmit}
              >
                Submit Selected to Issue Workspace
              </button>
            </div>
          )}
        </div>
      )}

      {/* TAB ISSUE */}
      {activeSubTab === 'issue' && (
        <div className="glass-panel">
          <h3 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>Issue Book / Movie Checkout</h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
            Check out a library book or movie catalog item to an active member registry:
          </p>

          <form onSubmit={handleIssueSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Select Library Item *</label>
                <select
                  className="form-control"
                  required
                  value={issueForm.item_id}
                  onChange={(e) => setIssueForm({ ...issueForm, item_id: parseInt(e.target.value) || 0 })}
                >
                  <option value={0}>-- Select Available Catalog Item --</option>
                  {itemsList
                    .filter((i) => i.status === 'Available')
                    .map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.serial_no} — {item.title} ({item.type})
                      </option>
                    ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Select Active Member *</label>
                <select
                  className="form-control"
                  required
                  value={issueForm.member_id}
                  onChange={(e) => setIssueForm({ ...issueForm, member_id: parseInt(e.target.value) || 0 })}
                >
                  <option value={0}>-- Select Active Membership ID --</option>
                  {membersList.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.membership_id} — {m.first_name} {m.last_name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Checkout / Issue Date *</label>
                <input
                  type="date"
                  className="form-control"
                  required
                  value={issueForm.issue_date}
                  onChange={(e) => setIssueForm({ ...issueForm, issue_date: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Expected Return Date *</label>
                <input
                  type="date"
                  className="form-control"
                  required
                  value={issueForm.return_date}
                  onChange={(e) => setIssueForm({ ...issueForm, return_date: e.target.value })}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Remarks / Special Notes</label>
              <textarea
                className="form-control"
                style={{ minHeight: '80px' }}
                placeholder="Borrower condition notes, special approvals..."
                value={issueForm.remarks}
                onChange={(e) => setIssueForm({ ...issueForm, remarks: e.target.value })}
              />
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem' }}>
              <button type="submit" className="btn btn-primary">
                <CheckCircle size={16} /> Issue Book Checkout
              </button>
              {selectedItemForIssue && (
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setSelectedItemForIssue(null)}
                >
                  Clear Prefill Selection
                </button>
              )}
            </div>
          </form>
        </div>
      )}

      {/* TAB RETURN */}
      {activeSubTab === 'return' && (
        <div className="glass-panel">
          <h3 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>Return Library Item Check-in</h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
            Process incoming returns. Overdue days will automatically trigger fine accruals:
          </p>

          <form onSubmit={handleReturnSubmit}>
            <div className="form-group">
              <label className="form-label">Select Issued Item (Mandatory) *</label>
              <select
                className="form-control"
                required
                value={returnTxId}
                onChange={(e) => setReturnTxId(parseInt(e.target.value) || 0)}
              >
                <option value={0}>-- Select Active Borrow Record --</option>
                {activeIssuesList.map((tx) => (
                  <option key={tx.id} value={tx.id}>
                    {tx.item_serial_no} — {tx.item_title} (Borrowed by: {tx.member_membership_id})
                  </option>
                ))}
              </select>
            </div>

            {selectedReturnTx && (
              <div
                style={{
                  backgroundColor: 'var(--bg-input)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-sm)',
                  padding: '1.25rem',
                  marginBottom: '1.5rem',
                }}
              >
                <h4 style={{ marginBottom: '0.75rem', fontSize: '0.95rem' }}>📋 Checkout Record Reference:</h4>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                    gap: '0.75rem',
                    fontSize: '0.85rem',
                  }}
                >
                  <div>
                    <strong>Borrower:</strong> {selectedReturnTx.member_name} ({selectedReturnTx.member_membership_id})
                  </div>
                  <div>
                    <strong>Serial Code:</strong> {selectedReturnTx.item_serial_no}
                  </div>
                  <div>
                    <strong>Issued Date:</strong> {selectedReturnTx.issue_date}
                  </div>
                  <div>
                    <strong>Expected Return:</strong> {selectedReturnTx.return_date}
                  </div>
                </div>
              </div>
            )}

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Actual Return Date *</label>
                <input
                  type="date"
                  className="form-control"
                  required
                  value={actualReturnDate}
                  onChange={(e) => setActualReturnDate(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Accrued Overdue Fine</label>
                <div style={{ position: 'relative' }}>
                  <span
                    style={{
                      position: 'absolute',
                      left: '12px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      color: runningFine > 0 ? 'var(--danger)' : 'var(--text-muted)',
                      fontWeight: 'bold',
                    }}
                  >
                    $
                  </span>
                  <input
                    type="text"
                    className="form-control"
                    style={{
                      paddingLeft: '24px',
                      color: runningFine > 0 ? 'var(--danger)' : 'var(--text-primary)',
                      fontWeight: runningFine > 0 ? 'bold' : 'normal',
                    }}
                    disabled
                    value={runningFine.toFixed(2)}
                  />
                </div>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Remarks / Special Notes</label>
              <textarea
                className="form-control"
                style={{ minHeight: '80px' }}
                placeholder="Item return physical condition check, pages checked..."
                value={returnRemarks}
                onChange={(e) => setReturnRemarks(e.target.value)}
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ marginTop: '0.5rem' }}>
              <CheckCircle size={16} /> Complete Return Check-in
            </button>
          </form>
        </div>
      )}

      {/* TAB PAY FINE */}
      {activeSubTab === 'pay_fine' && (
        <div className="glass-panel">
          <h3 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>Pay Fine Terminal</h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
            Settle outstanding library dues. Cleared amounts update member profiles instantly:
          </p>

          <form onSubmit={handlePayFineSubmit}>
            <div className="form-group">
              <label className="form-label">Select Outstanding Fine Registry *</label>
              <select
                className="form-control"
                required
                value={fineTxId}
                onChange={(e) => setFineTxId(parseInt(e.target.value) || 0)}
              >
                <option value={0}>-- Select Outstanding Fine Record --</option>
                {unpaidFinesList.map((tx) => (
                  <option key={tx.id} value={tx.id}>
                    {tx.item_serial_no} — {tx.item_title} (Dues: ${tx.fine_calculated.toFixed(2)} by {tx.member_name})
                  </option>
                ))}
              </select>
            </div>

            {selectedFineTx && (
              <div
                style={{
                  backgroundColor: 'var(--bg-input)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-sm)',
                  padding: '1.5rem',
                  marginBottom: '1.5rem',
                }}
              >
                <h4 style={{ marginBottom: '1rem', fontSize: '0.95rem', color: 'var(--danger)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <AlertTriangle size={18} /> Fine Clearance Ledger Details:
                </h4>
                
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                    gap: '1rem',
                    fontSize: '0.85rem',
                  }}
                >
                  <div><strong>Member:</strong> {selectedFineTx.member_name} ({selectedFineTx.member_membership_id})</div>
                  <div><strong>Serial Code:</strong> {selectedFineTx.item_serial_no}</div>
                  <div><strong>Expected Return:</strong> {selectedFineTx.return_date}</div>
                  <div><strong>Actual Return:</strong> {selectedFineTx.actual_return_date}</div>
                  <div style={{ color: 'var(--danger)', fontSize: '1rem', gridColumn: 'span 2', marginTop: '0.5rem' }}>
                    <strong>Total Overdue Fine:</strong> ${selectedFineTx.fine_calculated.toFixed(2)}
                  </div>
                </div>

                <div style={{ marginTop: '1.25rem' }}>
                  <label className="checkbox-label" style={{ fontWeight: 'bold', color: 'var(--accent)' }}>
                    <input type="checkbox" className="checkbox-input" required />
                    Confirm Fine Settle Amount of ${selectedFineTx.fine_calculated.toFixed(2)} PAID IN FULL
                  </label>
                </div>
              </div>
            )}

            <button type="submit" className="btn btn-primary" disabled={!fineTxId}>
              <DollarSign size={16} /> Process Fine Payment Receipt
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
