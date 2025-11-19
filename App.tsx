
import React, { useState, useEffect } from 'react';
import { DataService } from './services/mockData';
import { Loan, LoanStatus, Transaction, TransactionType, User } from './types';
import { Layout } from './components/Layout';
import { Dashboard } from './components/Dashboard';
import { Loans } from './components/Loans';
import { TransactionHistory } from './components/Transactions';
import { Reports } from './components/Reports';
import { Onboarding } from './components/Onboarding';
import { VeoStudio } from './components/VeoStudio';

const POINTS_CONFIG = {
    LOGIN: {
        ADMIN: 50,
        CLIENT: 10
    }
};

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

  const handleRepayment = (loanId: string, amount: number) => {
    const loan = loans.find(l => l.id === loanId);
    if (!loan) return;

    const totalDue = loan.amount * (1 + loan.interestRate / 100);
    let newPaidAmount = loan.paidAmount + amount;
    let newStatus = loan.status;

    // Check if fully paid (allowing for tiny float discrepancies)
    if (newPaidAmount >= totalDue - 0.01) {
        newPaidAmount = totalDue;
        newStatus = LoanStatus.PAID;
    }

    const updatedLoan = { ...loan, paidAmount: newPaidAmount, status: newStatus };
    
    DataService.updateLoan(updatedLoan);
    setLoans(DataService.getLoans()); // Refresh loans

    const transaction: Transaction = {
      id: `t${Date.now()}`,
      loanId: loan.id,
      userId: loan.borrowerId,
      userName: loan.borrowerName,
      type: TransactionType.REPAYMENT,
      amount: amount,
      date: new Date().toISOString(),
      description: `Repayment for Loan #${loan.id}`
    };
    DataService.addTransaction(transaction);
    setTransactions(DataService.getTransactions());

    // Award Marketing Points: 1 point per $10 repaid
    if (amount > 0) {
        const earnedPoints = Math.floor(amount / 10);
        if (earnedPoints > 0) {
            const updatedUser = DataService.updateUserPoints(loan.borrowerId, earnedPoints);
            // If admin is doing repayment on behalf, we still update DB but don't need to update current user state if they aren't the borrower
            if (currentUser && currentUser.id === loan.borrowerId && updatedUser) {
                setCurrentUser(updatedUser);
            }
        }
    }
  };

  const handleConsumePoints = (amount: number) => {
      if (currentUser) {
          const updatedUser = DataService.updateUserPoints(currentUser.id, -amount);
          if (updatedUser) {
              setCurrentUser(updatedUser);
          }
      }
  };

  const handleLogin = (user: User) => {
      // 1. Ensure user exists in DB (if new)
      DataService.addUser(user); 
      
      // 2. Apply Login Bonus Points
      const loginBonus = user.role === 'ADMIN' 
          ? POINTS_CONFIG.LOGIN.ADMIN 
          : POINTS_CONFIG.LOGIN.CLIENT;
          
      const updatedUser = DataService.updateUserPoints(user.id, loginBonus);

      // 3. Sync State
      setUsers(DataService.getUsers());
      setCurrentUser(updatedUser || user);
  };

  const handleLogout = () => {
      setCurrentUser(null);
      setActiveTab('dashboard');
  };

  if (!currentUser) {
    return <Onboarding onComplete={handleLogin} />;
  }

  // RBAC Data Filtering
  const isAdmin = currentUser.role === 'ADMIN';
  
  // Logic:
  // 1. Admins only see clients assigned to them (officerId matches currentUser.id).
  // 2. Clients only see themselves.
  
  const managedClientIds = isAdmin 
    ? users.filter(u => u.officerId === currentUser.id).map(u => u.id)
    : [currentUser.id]; // For clients, effectively just themselves

  const visibleUsers = isAdmin
    ? users.filter(u => u.officerId === currentUser.id) // Admin sees managed clients
    : users.filter(u => u.id === currentUser.id); // Client sees self

  const visibleLoans = isAdmin 
    ? loans.filter(l => managedClientIds.includes(l.borrowerId))
    : loans.filter(l => l.borrowerId === currentUser.id);
    
  const visibleTransactions = isAdmin 
    ? transactions.filter(t => managedClientIds.includes(t.userId))
    : transactions.filter(t => t.userId === currentUser.id);

  return (
    <Layout 
      activeTab={activeTab} 
      setActiveTab={setActiveTab} 
      onLogout={handleLogout}
      userName={currentUser.name}
      userRole={currentUser.role}
      marketingPoints={currentUser.marketingPoints || 0}
    >
      {activeTab === 'dashboard' && (
        <Dashboard 
          loans={visibleLoans} 
          transactions={visibleTransactions} 
          usersCount={visibleUsers.length} 
          userRole={currentUser.role}
        />
      )}
      {activeTab === 'loans' && (
        <Loans 
          loans={visibleLoans} 
          users={visibleUsers} 
          currentUser={currentUser}
          onCreateLoan={handleCreateLoan}
          onUpdateStatus={handleUpdateLoanStatus}
          onRepay={handleRepayment}
        />
      )}
      {activeTab === 'transactions' && (
        <TransactionHistory 
          transactions={visibleTransactions}
          users={visibleUsers}
          userRole={currentUser.role}
        />
      )}
      {activeTab === 'veo' && (
        <VeoStudio 
            userPoints={currentUser.marketingPoints || 0}
            onConsumePoints={handleConsumePoints}
        />
      )}
      {activeTab === 'reports' && isAdmin && (
        <Reports 
            loans={visibleLoans} 
            transactions={visibleTransactions} 
            userPoints={currentUser.marketingPoints || 0}
            onConsumePoints={handleConsumePoints}
        />
      )}
    </Layout>
  );
}

export default App;