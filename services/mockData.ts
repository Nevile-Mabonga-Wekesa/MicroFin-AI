
import { Loan, LoanStatus, Transaction, TransactionType, User } from '../types';

// Initial Mock Data
const MOCK_USERS: User[] = [
  { id: 'admin1', name: 'Admin User', email: 'admin@microfin.com', role: 'ADMIN', marketingPoints: 1000 },
  { id: 'admin2', name: 'Sarah Officer', email: 'sarah@microfin.com', role: 'ADMIN', marketingPoints: 800 },
  { id: 'u1', name: 'Alice Johnson', email: 'alice@example.com', role: 'CLIENT', marketingPoints: 150, officerId: 'admin1' },
  { id: 'u2', name: 'Bob Smith', email: 'bob@example.com', role: 'CLIENT', marketingPoints: 300, officerId: 'admin1' },
  { id: 'u3', name: 'Charlie Brown', email: 'charlie@example.com', role: 'CLIENT', marketingPoints: 50, officerId: 'admin2' },
];

const MOCK_LOANS: Loan[] = [
  {
    id: 'l1',
    borrowerId: 'u1',
    borrowerName: 'Alice Johnson',
    amount: 5000,
    interestRate: 5,
    durationMonths: 12,
    startDate: '2023-01-15',
    dueDate: '2024-01-15',
    status: LoanStatus.ACTIVE,
    paidAmount: 1200,
  },
  {
    id: 'l2',
    borrowerId: 'u2',
    borrowerName: 'Bob Smith',
    amount: 2000,
    interestRate: 8,
    durationMonths: 6,
    startDate: '2023-03-10',
    dueDate: '2023-09-10',
    status: LoanStatus.PAID,
    paidAmount: 2160, // Principal + Interest
  },
  {
    id: 'l3',
    borrowerId: 'u3',
    borrowerName: 'Charlie Brown',
    amount: 10000,
    interestRate: 4,
    durationMonths: 24,
    startDate: '2023-05-20',
    dueDate: '2025-05-20',
    status: LoanStatus.PENDING,
    paidAmount: 0,
  },
];

const MOCK_TRANSACTIONS: Transaction[] = [
  { id: 't1', userId: 'u1', userName: 'Alice Johnson', type: TransactionType.DISBURSEMENT, amount: 5000, date: '2023-01-15', description: 'Loan Disbursement', loanId: 'l1' },
  { id: 't2', userId: 'u1', userName: 'Alice Johnson', type: TransactionType.REPAYMENT, amount: 200, date: '2023-02-15', description: 'Monthly Repayment', loanId: 'l1' },
  { id: 't3', userId: 'u2', userName: 'Bob Smith', type: TransactionType.DISBURSEMENT, amount: 2000, date: '2023-03-10', description: 'Loan Disbursement', loanId: 'l2' },
  { id: 't4', userId: 'u2', userName: 'Bob Smith', type: TransactionType.REPAYMENT, amount: 2160, date: '2023-09-10', description: 'Full Repayment', loanId: 'l2' },
];

// Local Storage Keys
const KEYS = {
  USERS: 'microfin_users',
  LOANS: 'microfin_loans',
  TRANSACTIONS: 'microfin_transactions',
};

// Helper to initialize data
const initData = () => {
  if (!localStorage.getItem(KEYS.USERS)) localStorage.setItem(KEYS.USERS, JSON.stringify(MOCK_USERS));
  if (!localStorage.getItem(KEYS.LOANS)) localStorage.setItem(KEYS.LOANS, JSON.stringify(MOCK_LOANS));
  if (!localStorage.getItem(KEYS.TRANSACTIONS)) localStorage.setItem(KEYS.TRANSACTIONS, JSON.stringify(MOCK_TRANSACTIONS));
};

initData();

export const DataService = {
  getUsers: (): User[] => JSON.parse(localStorage.getItem(KEYS.USERS) || '[]'),
  getLoans: (): Loan[] => JSON.parse(localStorage.getItem(KEYS.LOANS) || '[]'),
  getTransactions: (): Transaction[] => JSON.parse(localStorage.getItem(KEYS.TRANSACTIONS) || '[]'),

  addLoan: (loan: Loan) => {
    const loans = DataService.getLoans();
    loans.push(loan);
    localStorage.setItem(KEYS.LOANS, JSON.stringify(loans));
  },

  addTransaction: (tx: Transaction) => {
    const txs = DataService.getTransactions();
    txs.unshift(tx); // Add to top
    localStorage.setItem(KEYS.TRANSACTIONS, JSON.stringify(txs));
  },

  addUser: (user: User) => {
    const users = DataService.getUsers();
    users.push(user);
    localStorage.setItem(KEYS.USERS, JSON.stringify(users));
  },
  
  updateLoanStatus: (id: string, status: LoanStatus) => {
     const loans = DataService.getLoans();
     const idx = loans.findIndex(l => l.id === id);
     if(idx !== -1) {
         loans[idx].status = status;
         localStorage.setItem(KEYS.LOANS, JSON.stringify(loans));
     }
  },

  updateLoan: (updatedLoan: Loan) => {
    const loans = DataService.getLoans();
    const idx = loans.findIndex(l => l.id === updatedLoan.id);
    if(idx !== -1) {
        loans[idx] = updatedLoan;
        localStorage.setItem(KEYS.LOANS, JSON.stringify(loans));
    }
  },

  updateUserPoints: (userId: string, pointsDelta: number) => {
    const users = DataService.getUsers();
    const idx = users.findIndex(u => u.id === userId);
    if (idx !== -1) {
        users[idx].marketingPoints = Math.max(0, (users[idx].marketingPoints || 0) + pointsDelta);
        localStorage.setItem(KEYS.USERS, JSON.stringify(users));
        return users[idx];
    }
    return null;
  }
};