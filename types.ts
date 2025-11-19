
export enum LoanStatus {
  PENDING = 'PENDING',
  ACTIVE = 'ACTIVE',
  PAID = 'PAID',
  DEFAULTED = 'DEFAULTED'
}

export enum TransactionType {
  DEPOSIT = 'DEPOSIT',
  WITHDRAWAL = 'WITHDRAWAL',
  REPAYMENT = 'REPAYMENT',
  DISBURSEMENT = 'DISBURSEMENT'
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'ADMIN' | 'CLIENT';
  avatarUrl?: string;
  marketingPoints: number;
  officerId?: string; // ID of the Admin managing this user
}

export interface Loan {
  id: string;
  borrowerId: string;
  borrowerName: string;
  amount: number;
  interestRate: number; // Percentage
  durationMonths: number;
  startDate: string;
  dueDate: string;
  status: LoanStatus;
  paidAmount: number;
}

export interface Transaction {
  id: string;
  loanId?: string; // Optional, links to a specific loan
  userId: string;
  userName: string;
  type: TransactionType;
  amount: number;
  date: string;
  description: string;
}

export interface FinancialReport {
  id: string;
  generatedAt: string;
  content: string; // Markdown content from AI
  subjectId: string; // User or Loan ID
}