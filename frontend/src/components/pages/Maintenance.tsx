import React, { useState, useEffect } from 'react';
import { useLms } from '../../context/LmsContext';
import type { Member, Item } from '../../context/LmsContext';
import { Plus, Edit2, ShieldAlert, CheckCircle, Search } from 'lucide-react';

export const Maintenance: React.FC = () => {
  const {
    currentUser,
    fetchMembers,
    createMember,
    updateMember,
    fetchItems,
    createItem,
    updateItem,
    fetchUsers,
    createUser,
    updateUser,
  } = useLms();

  const [activeSubTab, setActiveSubTab] = useState<'members' | 'items' | 'users'>('members');

  // Member Form State
  const [memberAction, setMemberAction] = useState<'add' | 'update'>('add');
  const [memberSearchQuery, setMemberSearchQuery] = useState('');
  const [foundMembers, setFoundMembers] = useState<Member[]>([]);
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);

  const [memberForm, setMemberForm] = useState({
    first_name: '',
    last_name: '',
    contact_name: '',
    contact_address: '',
    contact_phone: '',
    aadhar_card_no: '',
    term: '1_year' as '6_months' | '1_year' | '2_years',
    start_date: new Date().toISOString().split('T')[0],
    end_date: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    status: 'Active' as 'Active' | 'Inactive',
  });

  // Book/Movie Form State
  const [itemAction, setItemAction] = useState<'add' | 'update'>('add');
  const [itemSearchQuery, setItemSearchQuery] = useState('');
  const [foundItems, setFoundItems] = useState<Item[]>([]);
  const [selectedItem, setSelectedItem] = useState<Item | null>(null);

  const [itemForm, setItemForm] = useState({
    title: '',
    creator: '',
    category: 'Science' as any,
    type: 'Book' as 'Book' | 'Movie',
    status: 'Available' as 'Available' | 'Issued',
    cost: 300,
    procurement_date: new Date().toISOString().split('T')[0],
    quantity: 1,
  });

  // User Form State
  const [userAction, setUserAction] = useState<'add' | 'update'>('add');
  const [usersList, setUsersList] = useState<any[]>([]);
  const [selectedUser, setSelectedUser] = useState<any | null>(null);
  const [userForm, setUserForm] = useState({
    username: '',
    password: '',
    name: '',
    is_admin: false,
    is_active: true,
  });

  // Security Check
  if (!currentUser?.is_admin) {
    return (
      <div className="glass-panel" style={{ textAlign: 'center', padding: '3rem', marginTop: '2rem' }}>
        <ShieldAlert size={48} style={{ color: 'var(--danger)', marginBottom: '1rem' }} />
        <h2 style={{ color: 'var(--danger)', marginBottom: '0.5rem' }}>Access Restricted</h2>
        <p>You do not have required privileges to open the Maintenance panel.</p>
      </div>
    );
  }

  // Load Users List when users tab is opened
  useEffect(() => {
    if (activeSubTab === 'users') {
      loadUsers();
    }
  }, [activeSubTab]);

  const loadUsers = async () => {
    const data = await fetchUsers();
    setUsersList(data);
  };

  // ─── MEMBER ACTIONS ─────────────────────────────────────────────
  const handleMemberSearch = async () => {
    if (!memberSearchQuery.trim()) return;
    const data = await fetchMembers(memberSearchQuery);
    setFoundMembers(data);
  };

  const selectMemberForUpdate = (m: Member) => {
    setSelectedMember(m);
    setMemberForm({
      first_name: m.first_name,
      last_name: m.last_name,
      contact_name: m.contact_name,
      contact_address: m.contact_address,
      contact_phone: m.contact_phone,
      aadhar_card_no: m.aadhar_card_no,
      term: m.term,
      start_date: m.start_date,
      end_date: m.end_date,
      status: m.status,
    });
  };

  const handleMemberSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (memberAction === 'add') {
      const res = await createMember(memberForm);
      if (res) {
        setMemberForm({
          first_name: '',
          last_name: '',
          contact_name: '',
          contact_address: '',
          contact_phone: '',
          aadhar_card_no: '',
          term: '1_year',
          start_date: new Date().toISOString().split('T')[0],
          end_date: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          status: 'Active',
        });
      }
    } else {
      if (!selectedMember) return;
      const res = await updateMember(selectedMember.id, memberForm);
      if (res) {
        setSelectedMember(null);
        setFoundMembers([]);
        setMemberSearchQuery('');
      }
    }
  };

  const handleTermChange = (term: '6_months' | '1_year' | '2_years') => {
    const startDate = new Date(memberForm.start_date);
    let days = 365;
    if (term === '6_months') days = 180;
    if (term === '2_years') days = 730;

    const endDate = new Date(startDate.getTime() + days * 24 * 60 * 60 * 1000);
    setMemberForm((prev) => ({
      ...prev,
      term,
      end_date: endDate.toISOString().split('T')[0],
    }));
  };

  // ─── ITEM ACTIONS ───────────────────────────────────────────────
  const handleItemSearch = async () => {
    if (!itemSearchQuery.trim()) return;
    const data = await fetchItems({ title: itemSearchQuery });
    setFoundItems(data);
  };

  const selectItemForUpdate = (item: Item) => {
    setSelectedItem(item);
    setItemForm({
      title: item.title,
      creator: item.creator,
      category: item.category,
      type: item.type,
      status: item.status,
      cost: item.cost,
      procurement_date: item.procurement_date,
      quantity: item.quantity,
    });
  };

  const handleItemSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (itemAction === 'add') {
      const res = await createItem(itemForm);
      if (res) {
        setItemForm({
          title: '',
          creator: '',
          category: 'Science',
          type: 'Book',
          status: 'Available',
          cost: 300,
          procurement_date: new Date().toISOString().split('T')[0],
          quantity: 1,
        });
      }
    } else {
      if (!selectedItem) return;
      const res = await updateItem(selectedItem.id, itemForm);
      if (res) {
        setSelectedItem(null);
        setFoundItems([]);
        setItemSearchQuery('');
      }
    }
  };

  // ─── USER ACTIONS ───────────────────────────────────────────────
  const selectUserForUpdate = (u: any) => {
    setSelectedUser(u);
    setUserForm({
      username: u.username,
      password: '',
      name: u.name,
      is_admin: u.is_admin,
      is_active: u.is_active,
    });
  };

  const handleUserSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (userAction === 'add') {
      const res = await createUser(userForm);
      if (res) {
        setUserForm({ username: '', password: '', name: '', is_admin: false, is_active: true });
        loadUsers();
      }
    } else {
      if (!selectedUser) return;
      const res = await updateUser(selectedUser.id, userForm);
      if (res) {
        setSelectedUser(null);
        setUserForm({ username: '', password: '', name: '', is_admin: false, is_active: true });
        loadUsers();
      }
    }
  };

  return (
    <div>
      <div style={{ marginBottom: '2.5rem' }}>
        <h1 style={{ fontSize: '2rem', fontFamily: 'var(--font-heading)', fontWeight: 700 }}>
          System Maintenance Hub
        </h1>
        <p style={{ color: 'var(--text-secondary)' }}>
          Configure library memberships, catalog records, and login user privileges.
        </p>
      </div>

      {/* Main Tabs */}
      <div className="toggle-tabs" style={{ maxWidth: '600px', marginBottom: '2rem' }}>
        <div
          className={`toggle-tab ${activeSubTab === 'members' ? 'active' : ''}`}
          onClick={() => setActiveSubTab('members')}
        >
          💳 Memberships
        </div>
        <div
          className={`toggle-tab ${activeSubTab === 'items' ? 'active' : ''}`}
          onClick={() => setActiveSubTab('items')}
        >
          📚 Catalog (Books/Movies)
        </div>
        <div
          className={`toggle-tab ${activeSubTab === 'users' ? 'active' : ''}`}
          onClick={() => setActiveSubTab('users')}
        >
          🔐 User Management
        </div>
      </div>

      {/* TABS INNER */}
      {activeSubTab === 'members' && (
        <div className="glass-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
            <h3 style={{ fontSize: '1.25rem' }}>Membership Maintenance</h3>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button
                className={`btn btn-sm ${memberAction === 'add' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => {
                  setMemberAction('add');
                  setSelectedMember(null);
                }}
              >
                <Plus size={16} /> Add Membership
              </button>
              <button
                className={`btn btn-sm ${memberAction === 'update' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setMemberAction('update')}
              >
                <Edit2 size={16} /> Update Membership
              </button>
            </div>
          </div>

          {memberAction === 'update' && !selectedMember && (
            <div style={{ marginBottom: '2rem' }}>
              <label className="form-label">Look Up Member (Name, Membership ID, or Aadhaar)</label>
              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. MEM-000001, Priya..."
                  value={memberSearchQuery}
                  onChange={(e) => setMemberSearchQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleMemberSearch()}
                />
                <button className="btn btn-primary" onClick={handleMemberSearch}>
                  <Search size={18} /> Search
                </button>
              </div>

              {foundMembers.length > 0 && (
                <div className="table-responsive" style={{ marginTop: '1.25rem', border: '1px solid var(--border-color)' }}>
                  <table className="table">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Name</th>
                        <th>Phone</th>
                        <th>Aadhaar</th>
                        <th>Term</th>
                        <th>Status</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {foundMembers.map((m) => (
                        <tr key={m.id}>
                          <td><strong>{m.membership_id}</strong></td>
                          <td>{m.first_name} {m.last_name}</td>
                          <td>{m.contact_phone}</td>
                          <td>{m.aadhar_card_no}</td>
                          <td>{m.term.replace('_', ' ')}</td>
                          <td>
                            <span className={`badge badge-${m.status === 'Active' ? 'success' : 'danger'}`}>
                              {m.status}
                            </span>
                          </td>
                          <td>
                            <button className="btn btn-sm btn-secondary" onClick={() => selectMemberForUpdate(m)}>
                              Select
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {(memberAction === 'add' || selectedMember) && (
            <form onSubmit={handleMemberSubmit}>
              <h4 style={{ marginBottom: '1.25rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
                {memberAction === 'add' ? '🆕 Add Library Membership' : `✏️ Update Membership: ${selectedMember?.membership_id}`}
              </h4>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">First Name *</label>
                  <input
                    type="text"
                    className="form-control"
                    required
                    value={memberForm.first_name}
                    onChange={(e) => setMemberForm({ ...memberForm, first_name: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Last Name *</label>
                  <input
                    type="text"
                    className="form-control"
                    required
                    value={memberForm.last_name}
                    onChange={(e) => setMemberForm({ ...memberForm, last_name: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Contact Name *</label>
                  <input
                    type="text"
                    className="form-control"
                    required
                    value={memberForm.contact_name}
                    onChange={(e) => setMemberForm({ ...memberForm, contact_name: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Contact Phone *</label>
                  <input
                    type="text"
                    className="form-control"
                    required
                    value={memberForm.contact_phone}
                    onChange={(e) => setMemberForm({ ...memberForm, contact_phone: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Aadhaar Card No *</label>
                <input
                  type="text"
                  className="form-control"
                  required
                  placeholder="1234-5678-9012"
                  value={memberForm.aadhar_card_no}
                  onChange={(e) => setMemberForm({ ...memberForm, aadhar_card_no: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Contact Address *</label>
                <textarea
                  className="form-control"
                  style={{ minHeight: '80px' }}
                  required
                  value={memberForm.contact_address}
                  onChange={(e) => setMemberForm({ ...memberForm, contact_address: e.target.value })}
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Membership Term *</label>
                  <div className="radio-group">
                    <label className="radio-label">
                      <input
                        type="radio"
                        name="term"
                        className="radio-input"
                        checked={memberForm.term === '6_months'}
                        onChange={() => handleTermChange('6_months')}
                      />
                      6 Months
                    </label>
                    <label className="radio-label">
                      <input
                        type="radio"
                        name="term"
                        className="radio-input"
                        checked={memberForm.term === '1_year'}
                        onChange={() => handleTermChange('1_year')}
                      />
                      1 Year
                    </label>
                    <label className="radio-label">
                      <input
                        type="radio"
                        name="term"
                        className="radio-input"
                        checked={memberForm.term === '2_years'}
                        onChange={() => handleTermChange('2_years')}
                      />
                      2 Years
                    </label>
                  </div>
                </div>

                {memberAction === 'update' && (
                  <div className="form-group">
                    <label className="form-label">Membership Action</label>
                    <div style={{ display: 'flex', gap: '1.25rem', marginTop: '0.5rem' }}>
                      <label className="checkbox-label" style={{ color: 'var(--danger)' }}>
                        <input
                          type="checkbox"
                          className="checkbox-input"
                          checked={memberForm.status === 'Inactive'}
                          onChange={(e) =>
                            setMemberForm({ ...memberForm, status: e.target.checked ? 'Inactive' : 'Active' })
                          }
                        />
                        Remove Membership (Deactivate)
                      </label>
                    </div>
                  </div>
                )}
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Start Date *</label>
                  <input
                    type="date"
                    className="form-control"
                    required
                    value={memberForm.start_date}
                    onChange={(e) => setMemberForm({ ...memberForm, start_date: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">End Date (Auto calculated)</label>
                  <input type="date" className="form-control" disabled value={memberForm.end_date} />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem' }}>
                <button type="submit" className="btn btn-primary">
                  <CheckCircle size={16} /> Save Membership
                </button>
                {selectedMember && (
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => {
                      setSelectedMember(null);
                      setFoundMembers([]);
                    }}
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          )}
        </div>
      )}

      {activeSubTab === 'items' && (
        <div className="glass-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
            <h3 style={{ fontSize: '1.25rem' }}>Item Catalog Maintenance</h3>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button
                className={`btn btn-sm ${itemAction === 'add' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => {
                  setItemAction('add');
                  setSelectedItem(null);
                }}
              >
                <Plus size={16} /> Add Catalog Item
              </button>
              <button
                className={`btn btn-sm ${itemAction === 'update' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => itemAction !== 'update' && setItemAction('update')}
              >
                <Edit2 size={16} /> Update Catalog Item
              </button>
            </div>
          </div>

          {itemAction === 'update' && !selectedItem && (
            <div style={{ marginBottom: '2rem' }}>
              <label className="form-label">Look Up Book/Movie (Title or Author/Director)</label>
              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. Inception, Carl Sagan..."
                  value={itemSearchQuery}
                  onChange={(e) => setItemSearchQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleItemSearch()}
                />
                <button className="btn btn-primary" onClick={handleItemSearch}>
                  <Search size={18} /> Search
                </button>
              </div>

              {foundItems.length > 0 && (
                <div className="table-responsive" style={{ marginTop: '1.25rem', border: '1px solid var(--border-color)' }}>
                  <table className="table">
                    <thead>
                      <tr>
                        <th>Serial No</th>
                        <th>Title</th>
                        <th>Creator</th>
                        <th>Category</th>
                        <th>Type</th>
                        <th>Status</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {foundItems.map((item) => (
                        <tr key={item.id}>
                          <td><strong>{item.serial_no}</strong></td>
                          <td>{item.title}</td>
                          <td>{item.creator}</td>
                          <td>{item.category}</td>
                          <td><span className="badge badge-info">{item.type}</span></td>
                          <td>
                            <span className={`badge badge-${item.status === 'Available' ? 'success' : 'danger'}`}>
                              {item.status}
                            </span>
                          </td>
                          <td>
                            <button className="btn btn-sm btn-secondary" onClick={() => selectItemForUpdate(item)}>
                              Select
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {(itemAction === 'add' || selectedItem) && (
            <form onSubmit={handleItemSubmit}>
              <h4 style={{ marginBottom: '1.25rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
                {itemAction === 'add' ? '🆕 Add Catalog Item (Book/Movie)' : `✏️ Update Catalog Item: ${selectedItem?.serial_no}`}
              </h4>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Item Type *</label>
                  <div className="radio-group">
                    <label className="radio-label">
                      <input
                        type="radio"
                        name="item_type"
                        className="radio-input"
                        checked={itemForm.type === 'Book'}
                        onChange={() => setItemForm({ ...itemForm, type: 'Book' })}
                        disabled={itemAction === 'update'} // Block editing type after save
                      />
                      Book
                    </label>
                    <label className="radio-label">
                      <input
                        type="radio"
                        name="item_type"
                        className="radio-input"
                        checked={itemForm.type === 'Movie'}
                        onChange={() => setItemForm({ ...itemForm, type: 'Movie' })}
                        disabled={itemAction === 'update'}
                      />
                      Movie
                    </label>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Category *</label>
                  <select
                    className="form-control"
                    value={itemForm.category}
                    onChange={(e) => setItemForm({ ...itemForm, category: e.target.value as any })}
                    disabled={itemAction === 'update'} // Category code generates serial range
                  >
                    <option value="Science">Science</option>
                    <option value="Economics">Economics</option>
                    <option value="Fiction">Fiction</option>
                    <option value="Children">Children</option>
                    <option value="Personal Development">Personal Development</option>
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Title / Name *</label>
                  <input
                    type="text"
                    className="form-control"
                    required
                    value={itemForm.title}
                    onChange={(e) => setItemForm({ ...itemForm, title: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">{itemForm.type === 'Book' ? 'Author *' : 'Director/Creator *'}</label>
                  <input
                    type="text"
                    className="form-control"
                    required
                    value={itemForm.creator}
                    onChange={(e) => setItemForm({ ...itemForm, creator: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Date of Procurement *</label>
                  <input
                    type="date"
                    className="form-control"
                    required
                    value={itemForm.procurement_date}
                    onChange={(e) => setItemForm({ ...itemForm, procurement_date: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Catalog Replacement Cost *</label>
                  <input
                    type="number"
                    className="form-control"
                    required
                    value={itemForm.cost}
                    onChange={(e) => setItemForm({ ...itemForm, cost: parseFloat(e.target.value) || 0 })}
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Copies / Quantity *</label>
                  <input
                    type="number"
                    className="form-control"
                    required
                    min={1}
                    value={itemForm.quantity}
                    onChange={(e) => setItemForm({ ...itemForm, quantity: parseInt(e.target.value) || 1 })}
                    disabled={itemAction === 'update'} // Read only on update
                  />
                </div>
                {itemAction === 'update' && (
                  <div className="form-group">
                    <label className="form-label">Item Availability Status</label>
                    <select
                      className="form-control"
                      value={itemForm.status}
                      onChange={(e) => setItemForm({ ...itemForm, status: e.target.value as any })}
                    >
                      <option value="Available">Available</option>
                      <option value="Issued">Issued</option>
                    </select>
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem' }}>
                <button type="submit" className="btn btn-primary">
                  <CheckCircle size={16} /> Save Catalog Entry
                </button>
                {selectedItem && (
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => {
                      setSelectedItem(null);
                      setFoundItems([]);
                    }}
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          )}
        </div>
      )}

      {activeSubTab === 'users' && (
        <div className="glass-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
            <h3 style={{ fontSize: '1.25rem' }}>Library Login Accounts</h3>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button
                className={`btn btn-sm ${userAction === 'add' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => {
                  setUserAction('add');
                  setSelectedUser(null);
                  setUserForm({ username: '', password: '', name: '', is_admin: false, is_active: true });
                }}
              >
                <Plus size={16} /> Configure User
              </button>
              <button
                className={`btn btn-sm ${userAction === 'update' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setUserAction('update')}
              >
                <Edit2 size={16} /> Manage Existing Users
              </button>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
            {/* Form Column */}
            <div>
              <form onSubmit={handleUserSubmit}>
                <h4 style={{ marginBottom: '1.25rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
                  {userAction === 'add' ? '🆕 Add New login User' : `✏️ Manage User Account: ${selectedUser?.username}`}
                </h4>

                <div className="form-group">
                  <label className="form-label">Username / User ID *</label>
                  <input
                    type="text"
                    className="form-control"
                    required
                    value={userForm.username}
                    onChange={(e) => setUserForm({ ...userForm, username: e.target.value })}
                    disabled={userAction === 'update'}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">{userAction === 'add' ? 'Password *' : 'Password (leave blank if unchanged)'}</label>
                  <input
                    type="password"
                    className="form-control"
                    required={userAction === 'add'}
                    value={userForm.password}
                    onChange={(e) => setUserForm({ ...userForm, password: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Display Name *</label>
                  <input
                    type="text"
                    className="form-control"
                    required
                    value={userForm.name}
                    onChange={(e) => setUserForm({ ...userForm, name: e.target.value })}
                  />
                </div>

                <div style={{ display: 'flex', gap: '2rem', margin: '1.25rem 0' }}>
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      className="checkbox-input"
                      checked={userForm.is_admin}
                      onChange={(e) => setUserForm({ ...userForm, is_admin: e.target.checked })}
                    />
                    Is Admin / Librarian
                  </label>

                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      className="checkbox-input"
                      checked={userForm.is_active}
                      onChange={(e) => setUserForm({ ...userForm, is_active: e.target.checked })}
                    />
                    Is Active Account
                  </label>
                </div>

                <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                  <CheckCircle size={16} /> Save User Account
                </button>
              </form>
            </div>

            {/* List Column */}
            <div>
              <h4 style={{ marginBottom: '1.25rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
                Active Users Directory
              </h4>

              <div className="table-responsive" style={{ border: '1px solid var(--border-color)' }}>
                <table className="table">
                  <thead>
                    <tr>
                      <th>User ID</th>
                      <th>Name</th>
                      <th>Role</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {usersList.map((u) => (
                      <tr key={u.id}>
                        <td><strong>{u.username}</strong></td>
                        <td>{u.name}</td>
                        <td>
                          <span className={`badge badge-${u.is_admin ? 'warning' : 'info'}`}>
                            {u.is_admin ? 'Admin' : 'User'}
                          </span>
                        </td>
                        <td>
                          <span className={`badge badge-${u.is_active ? 'success' : 'danger'}`}>
                            {u.is_active ? 'Active' : 'Disabled'}
                          </span>
                        </td>
                        <td>
                          <button
                            className="btn btn-sm btn-secondary"
                            onClick={() => {
                              setUserAction('update');
                              selectUserForUpdate(u);
                            }}
                          >
                            Select
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
