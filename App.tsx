import React, { useState, useEffect } from 'react';
import { DataService } from './services/mockData';
import { Loan, LoanStatus, Transaction, User } from './types';
import { Layout } from './components/Layout';
import { Dashboard } from './components/Dashboard';
import { Loans } from './components/Loans';
import { TransactionHistory } from './components/Transactions';
import { Reports } from './components/Reports';
import { Onboarding } from './components/Onboarding';

function App() {
  // User State (Simulated Auth)
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  
  // Data State
  const [activeTab, setActiveTab] = useState('dashboard');
  const [loans, setLoans] = useState<Loan[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [users, setUsers] = useState<User[]>([]);

  // Initialize Data
  useEffect(() => {
    const loadData = () => {
      setLoans(DataService.getLoans());
      setTransactions(DataService.getTransactions());
      setUsers(DataService.getUsers());
    };
    
    loadData();
    
    // Listen for storage changes to sync across tabs (optional polish)
    window.addEventListener('storage', loadData);
    return () => window.removeEventListener('storage', loadData);
  }, []);

  const handleCreateLoan = (newLoan: Loan) => {
    DataService.addLoan(newLoan);
    setLoans(DataService.getLoans()); // Refresh
  };

  const handleUpdateLoanStatus = (id: string, status: LoanStatus) => {
      DataService.updateLoanStatus(id, status);
      setLoans(DataService.getLoans());
  };

  const handleLogin = (user: User) => {
      DataService.addUser(user); // Ensure current user is in DB
      setUsers(DataService.getUsers());
      setCurrentUser(user);
  };

  const handleLogout = () => {
      setCurrentUser(null);
      setActiveTab('dashboard');
  };

  if (!currentUser) {
    return <Onboarding onComplete={handleLogin} />;
  }

  return (
    <Layout 
      activeTab={activeTab} 
      setActiveTab={setActiveTab} 
      onLogout={handleLogout}
      userName={currentUser.name}
      userRole={currentUser.role}
    >
      {activeTab === 'dashboard' && (
        <Dashboard 
          loans={loans} 
          transactions={transactions} 
          usersCount={users.length} 
        />
      )}
      {activeTab === 'loans' && (
        <Loans 
          loans={loans} 
          users={users} 
          onCreateLoan={handleCreateLoan}
          onUpdateStatus={handleUpdateLoanStatus}
        />
      )}
      {activeTab === 'transactions' && (
        <TransactionHistory transactions={transactions} />
      )}
      {activeTab === 'reports' && (
        <Reports loans={loans} transactions={transactions} />
      )}
    </Layout>
  );
}

export default App;