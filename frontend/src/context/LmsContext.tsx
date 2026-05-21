import React, { createContext, useContext, useState, useEffect } from 'react';
import { useToast } from './ToastContext';

export interface LmsUser {
  id: number;
  username: string;
  name: string;
  is_admin: boolean;
}

export interface Member {
  id: number;
  membership_id: string;
  first_name: string;
  last_name: string;
  contact_name: string;
  contact_address: string;
  contact_phone: string;
  aadhar_card_no: string;
  term: '6_months' | '1_year' | '2_years';
  start_date: string;
  end_date: string;
  status: 'Active' | 'Inactive';
}

export interface Item {
  id: number;
  serial_no: string;
  title: string;
  creator: string;
  category: 'Science' | 'Economics' | 'Fiction' | 'Children' | 'Personal Development';
  type: 'Book' | 'Movie';
  status: 'Available' | 'Issued';
  cost: number;
  procurement_date: string;
  quantity: number;
}

export interface Transaction {
  id: number;
  item: number;
  item_title: string;
  item_serial_no: string;
  member: number;
  member_name: string;
  member_membership_id: string;
  issue_date: string;
  return_date: string;
  actual_return_date: string | null;
  fine_calculated: number;
  fine_paid: boolean;
  remarks: string;
  status: 'Issued' | 'Returned' | 'Request';
}

export interface DashboardStats {
  total_books: number;
  total_movies: number;
  total_members: number;
  active_issues: number;
  overdue_count: number;
  pending_fines: number;
  categories: {
    [key: string]: {
      books: number;
      movies: number;
    };
  };
}

interface LmsContextProps {
  currentUser: LmsUser | null;
  activeTab: string;
  activeView: string;
  selectedItemForIssue: Item | null;
  theme: 'dark' | 'light';
  loading: boolean;
  
  // Navigation
  navigate: (tab: string, view?: string) => void;
  setSelectedItemForIssue: (item: Item | null) => void;
  toggleTheme: () => void;
  
  // Auth Operations
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => void;
  
  // Member CRUD
  fetchMembers: (search?: string) => Promise<Member[]>;
  createMember: (member: Omit<Member, 'id' | 'membership_id'>) => Promise<Member | null>;
  updateMember: (id: number, member: Partial<Member>) => Promise<Member | null>;
  
  // Item CRUD
  fetchItems: (filters?: Record<string, string>) => Promise<Item[]>;
  fetchAvailableItems: () => Promise<Item[]>;
  createItem: (item: Omit<Item, 'id' | 'serial_no'>) => Promise<Item | null>;
  updateItem: (id: number, item: Partial<Item>) => Promise<Item | null>;
  
  // Transactions
  fetchTransactions: (filters?: Record<string, string>) => Promise<Transaction[]>;
  fetchActiveIssues: () => Promise<Transaction[]>;
  fetchOverdueReturns: () => Promise<Transaction[]>;
  issueBook: (itemId: number, memberId: number, issueDate: string, returnDate: string, remarks?: string) => Promise<Transaction | null>;
  returnBook: (transactionId: number, actualReturnDate: string, remarks?: string) => Promise<Transaction | null>;
  payFine: (transactionId: number) => Promise<Transaction | null>;
  
  // Dashboard & Admins
  fetchDashboardStats: () => Promise<DashboardStats | null>;
  fetchUsers: () => Promise<any[]>;
  createUser: (userData: any) => Promise<any>;
  updateUser: (id: number, userData: any) => Promise<any>;
}

const LmsContext = createContext<LmsContextProps | undefined>(undefined);

export const LmsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { showToast } = useToast();
  const [currentUser, setCurrentUser] = useState<LmsUser | null>(null);
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [activeView, setActiveView] = useState<string>('default');
  const [selectedItemForIssue, setSelectedItemForIssueState] = useState<Item | null>(null);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [loading, setLoading] = useState<boolean>(false);

  // Restore auth state from localStorage
  useEffect(() => {
    const savedUser = localStorage.getItem('lms_user');
    if (savedUser) {
      try {
        setCurrentUser(JSON.parse(savedUser));
      } catch (e) {
        localStorage.removeItem('lms_user');
      }
    }
    
    const savedTheme = localStorage.getItem('lms_theme') as 'dark' | 'light';
    if (savedTheme) {
      setTheme(savedTheme);
      if (savedTheme === 'light') {
        document.documentElement.classList.add('light-theme');
      }
    }
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
    localStorage.setItem('lms_theme', newTheme);
    if (newTheme === 'light') {
      document.documentElement.classList.add('light-theme');
    } else {
      document.documentElement.classList.remove('light-theme');
    }
    showToast('info', 'Theme Toggled', `Switched to ${newTheme} mode`);
  };

  const navigate = (tab: string, view = 'default') => {
    setActiveTab(tab);
    setActiveView(view);
  };

  const setSelectedItemForIssue = (item: Item | null) => {
    setSelectedItemForIssueState(item);
  };

  // ─── HTTP Helper ────────────────────────────────────────────────
  const request = async (url: string, options: RequestInit = {}) => {
    setLoading(true);
    try {
      const response = await fetch(url, {
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
        ...options,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || errorData.detail || JSON.stringify(errorData) || 'API error occurred');
      }

      return await response.json();
    } catch (error: any) {
      console.error('Request failed:', error);
      showToast('danger', 'Operation Failed', error.message || 'Network error');
      return null;
    } finally {
      setLoading(false);
    }
  };

  // ─── Auth ───────────────────────────────────────────────────────
  const login = async (username: string, password: string): Promise<boolean> => {
    const data = await request('/api/auth/login/', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });

    if (data) {
      setCurrentUser(data);
      localStorage.setItem('lms_user', JSON.stringify(data));
      showToast('success', 'Welcome Back', `Logged in successfully as ${data.name}`);
      navigate('dashboard');
      return true;
    }
    return false;
  };

  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem('lms_user');
    showToast('info', 'Logged Out', 'Successfully logged out of the session');
    navigate('login');
  };

  // ─── Member CRUD ────────────────────────────────────────────────
  const fetchMembers = async (search?: string): Promise<Member[]> => {
    const url = search ? `/api/members/?search=${encodeURIComponent(search)}` : '/api/members/';
    const data = await request(url);
    return data || [];
  };

  const createMember = async (memberData: Omit<Member, 'id' | 'membership_id'>): Promise<Member | null> => {
    const data = await request('/api/members/', {
      method: 'POST',
      body: JSON.stringify(memberData),
    });
    if (data) {
      showToast('success', 'Member Registered', `Successfully created membership: ${data.membership_id}`);
    }
    return data;
  };

  const updateMember = async (id: number, memberData: Partial<Member>): Promise<Member | null> => {
    const data = await request(`/api/members/${id}/`, {
      method: 'PATCH',
      body: JSON.stringify(memberData),
    });
    if (data) {
      showToast('success', 'Member Updated', `Successfully updated membership: ${data.membership_id}`);
    }
    return data;
  };

  // ─── Item CRUD ──────────────────────────────────────────────────
  const fetchItems = async (filters: Record<string, string> = {}): Promise<Item[]> => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, val]) => {
      if (val) params.append(key, val);
    });
    const url = `/api/items/?${params.toString()}`;
    const data = await request(url);
    return data || [];
  };

  const fetchAvailableItems = async (): Promise<Item[]> => {
    const data = await request('/api/items/available/');
    return data || [];
  };

  const createItem = async (itemData: Omit<Item, 'id' | 'serial_no'>): Promise<Item | null> => {
    const data = await request('/api/items/', {
      method: 'POST',
      body: JSON.stringify(itemData),
    });
    if (data) {
      showToast('success', 'Catalog Item Added', `Successfully cataloged: ${data.serial_no} — ${data.title}`);
    }
    return data;
  };

  const updateItem = async (id: number, itemData: Partial<Item>): Promise<Item | null> => {
    const data = await request(`/api/items/${id}/`, {
      method: 'PATCH',
      body: JSON.stringify(itemData),
    });
    if (data) {
      showToast('success', 'Catalog Item Updated', `Successfully updated item: ${data.serial_no}`);
    }
    return data;
  };

  // ─── Transactions ────────────────────────────────────────────────
  const fetchTransactions = async (filters: Record<string, string> = {}): Promise<Transaction[]> => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, val]) => {
      if (val) params.append(key, val);
    });
    const url = `/api/transactions/?${params.toString()}`;
    const data = await request(url);
    return data || [];
  };

  const fetchActiveIssues = async (): Promise<Transaction[]> => {
    const data = await request('/api/transactions/active-issues/');
    return data || [];
  };

  const fetchOverdueReturns = async (): Promise<Transaction[]> => {
    const data = await request('/api/transactions/overdue/');
    return data || [];
  };

  const issueBook = async (
    itemId: number,
    memberId: number,
    issueDate: string,
    returnDate: string,
    remarks = ''
  ): Promise<Transaction | null> => {
    const data = await request('/api/transactions/issue/', {
      method: 'POST',
      body: JSON.stringify({ item_id: itemId, member_id: memberId, issue_date: issueDate, return_date: returnDate, remarks }),
    });
    if (data) {
      showToast('success', 'Lending Successful', `Issued: ${data.item_serial_no} to member.`);
    }
    return data;
  };

  const returnBook = async (
    transactionId: number,
    actualReturnDate: string,
    remarks = ''
  ): Promise<Transaction | null> => {
    const data = await request('/api/transactions/return/', {
      method: 'POST',
      body: JSON.stringify({ transaction_id: transactionId, actual_return_date: actualReturnDate, remarks }),
    });
    if (data) {
      if (data.fine_calculated > 0 && !data.fine_paid) {
        showToast('warning', 'Return Registered with Fine', `Overdue fine calculated: $${data.fine_calculated}`);
      } else {
        showToast('success', 'Returned Successfully', 'The library item is now available.');
      }
    }
    return data;
  };

  const payFine = async (transactionId: number): Promise<Transaction | null> => {
    const data = await request('/api/transactions/pay-fine/', {
      method: 'POST',
      body: JSON.stringify({ transaction_id: transactionId, fine_paid: true }),
    });
    if (data) {
      showToast('success', 'Fine Cleared', 'Successfully marked the overdue fine as PAID');
    }
    return data;
  };

  // ─── Dashboard & Admin Views ────────────────────────────────────
  const fetchDashboardStats = async (): Promise<DashboardStats | null> => {
    return await request('/api/dashboard/stats/');
  };

  const fetchUsers = async (): Promise<any[]> => {
    const data = await request('/api/users/');
    return data || [];
  };

  const createUser = async (userData: any): Promise<any> => {
    const data = await request('/api/users/', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
    if (data) {
      showToast('success', 'User Configured', `Successfully registered login user: ${data.username}`);
    }
    return data;
  };

  const updateUser = async (id: number, userData: any): Promise<any> => {
    const data = await request(`/api/users/${id}/`, {
      method: 'PATCH',
      body: JSON.stringify(userData),
    });
    if (data) {
      showToast('success', 'User Session Configured', `Successfully updated user: ${data.username}`);
    }
    return data;
  };

  return (
    <LmsContext.Provider
      value={{
        currentUser,
        activeTab,
        activeView,
        selectedItemForIssue,
        theme,
        loading,
        navigate,
        setSelectedItemForIssue,
        toggleTheme,
        login,
        logout,
        fetchMembers,
        createMember,
        updateMember,
        fetchItems,
        fetchAvailableItems,
        createItem,
        updateItem,
        fetchTransactions,
        fetchActiveIssues,
        fetchOverdueReturns,
        issueBook,
        returnBook,
        payFine,
        fetchDashboardStats,
        fetchUsers,
        createUser,
        updateUser,
      }}
    >
      {children}
    </LmsContext.Provider>
  );
};

export const useLms = () => {
  const context = useContext(LmsContext);
  if (!context) {
    throw new Error('useLms must be used within an LmsProvider');
  }
  return context;
};
