import React, { useState } from 'react';
import { Loan, LoanStatus, User } from '../types';
import { Plus, Search, Check, X, Clock, AlertTriangle, DollarSign } from 'lucide-react';

interface LoansProps {
  loans: Loan[];
  users: User[];
  onCreateLoan: (loan: Loan) => void;
  onUpdateStatus: (id: string, status: LoanStatus) => void;
}

export const Loans: React.FC<LoansProps> = ({ loans, users, onCreateLoan, onUpdateStatus }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Form State
  const [newLoan, setNewLoan] = useState<Partial<Loan>>({
    amount: 1000,
    interestRate: 5,
    durationMonths: 12,
  });
  const [selectedBorrower, setSelectedBorrower] = useState(users[0]?.id || '');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const borrower = users.find(u => u.id === selectedBorrower);
    if (!borrower) return;

    const loan: Loan = {
      id: `l${Date.now()}`,
      borrowerId: borrower.id,
      borrowerName: borrower.name,
      amount: Number(newLoan.amount),
      interestRate: Number(newLoan.interestRate),
      durationMonths: Number(newLoan.durationMonths),
      startDate: new Date().toISOString().split('T')[0],
      status: LoanStatus.PENDING,
      paidAmount: 0,
    };
    onCreateLoan(loan);
    setIsModalOpen(false);
  };

  const filteredLoans = loans.filter(l => 
    l.borrowerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    l.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusColor = (status: LoanStatus) => {
    switch(status) {
      case LoanStatus.ACTIVE: return 'bg-emerald-100 text-emerald-700';
      case LoanStatus.PENDING: return 'bg-amber-100 text-amber-700';
      case LoanStatus.DEFAULTED: return 'bg-red-100 text-red-700';
      case LoanStatus.PAID: return 'bg-blue-100 text-blue-700';
      default: return 'bg-slate-100 text-slate-700';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
            <h2 className="text-3xl font-bold text-slate-800">Loan Management</h2>
            <p className="text-slate-500">View and manage borrower applications.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors shadow-sm"
        >
          <Plus className="w-4 h-4" />
          New Application
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex items-center gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input 
            type="text" 
            placeholder="Search loans or borrowers..." 
            className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Loans Grid/Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-600 font-medium border-b border-slate-200">
              <tr>
                <th className="px-6 py-4">Loan ID</th>
                <th className="px-6 py-4">Borrower</th>
                <th className="px-6 py-4">Amount</th>
                <th className="px-6 py-4">Progress</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredLoans.map(loan => {
                const progress = (loan.paidAmount / (loan.amount * (1 + loan.interestRate/100))) * 100;
                
                return (
                  <tr key={loan.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 font-mono text-slate-500">#{loan.id}</td>
                    <td className="px-6 py-4 font-medium text-slate-800">{loan.borrowerName}</td>
                    <td className="px-6 py-4 text-slate-600">${loan.amount.toLocaleString()}</td>
                    <td className="px-6 py-4">
                      <div className="w-24 bg-slate-200 rounded-full h-2 mb-1">
                        <div className="bg-emerald-500 h-2 rounded-full" style={{ width: `${Math.min(progress, 100)}%` }}></div>
                      </div>
                      <span className="text-xs text-slate-400">{progress.toFixed(0)}% Paid</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${getStatusColor(loan.status)}`}>
                        {loan.status === LoanStatus.ACTIVE && <Clock className="w-3 h-3" />}
                        {loan.status === LoanStatus.PAID && <Check className="w-3 h-3" />}
                        {loan.status === LoanStatus.DEFAULTED && <AlertTriangle className="w-3 h-3" />}
                        {loan.status === LoanStatus.PENDING && <Clock className="w-3 h-3" />}
                        {loan.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      {loan.status === LoanStatus.PENDING && (
                        <div className="flex justify-end gap-2">
                            <button onClick={() => onUpdateStatus(loan.id, LoanStatus.ACTIVE)} className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-lg" title="Approve">
                                <Check className="w-4 h-4" />
                            </button>
                            <button className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg" title="Reject">
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                      )}
                      {loan.status === LoanStatus.ACTIVE && (
                           <button className="text-xs text-blue-600 hover:text-blue-700 font-medium">View Details</button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {filteredLoans.length === 0 && (
              <div className="p-8 text-center text-slate-400">No loans found matching your search.</div>
          )}
        </div>
      </div>

      {/* Create Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h3 className="text-xl font-bold text-slate-800">New Loan Application</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Borrower</label>
                <select 
                  className="w-full p-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
                  value={selectedBorrower}
                  onChange={e => setSelectedBorrower(e.target.value)}
                >
                  {users.map(u => (
                    <option key={u.id} value={u.id}>{u.name} ({u.email})</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Amount ($)</label>
                    <input 
                        type="number" 
                        className="w-full p-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
                        value={newLoan.amount}
                        onChange={e => setNewLoan({...newLoan, amount: Number(e.target.value)})}
                        min="100"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Interest Rate (%)</label>
                    <input 
                        type="number" 
                        className="w-full p-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
                        value={newLoan.interestRate}
                        onChange={e => setNewLoan({...newLoan, interestRate: Number(e.target.value)})}
                        step="0.1"
                    />
                </div>
              </div>
              <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Duration (Months)</label>
                  <input 
                      type="number" 
                      className="w-full p-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
                      value={newLoan.durationMonths}
                      onChange={e => setNewLoan({...newLoan, durationMonths: Number(e.target.value)})}
                  />
              </div>
              
              <div className="pt-4 flex gap-3">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 px-4 py-2.5 text-slate-600 font-medium bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors">Cancel</button>
                <button type="submit" className="flex-1 px-4 py-2.5 text-white font-medium bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors shadow-sm">Create Application</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};