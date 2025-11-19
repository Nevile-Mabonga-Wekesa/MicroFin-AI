import React, { useState, useEffect, useMemo } from 'react';
import { Loan, LoanStatus, User } from '../types';
import { Plus, Search, Check, X, Clock, AlertTriangle, User as UserIcon, DollarSign, Percent, Calendar, Wallet, ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';

interface LoansProps {
  loans: Loan[];
  users: User[];
  currentUser: User;
  onCreateLoan: (loan: Loan) => void;
  onUpdateStatus: (id: string, status: LoanStatus) => void;
  onRepay: (id: string, amount: number) => void;
}

type SortKey = keyof Loan | 'progress';
type SortDirection = 'asc' | 'desc';

export const Loans: React.FC<LoansProps> = ({ loans, users, currentUser, onCreateLoan, onUpdateStatus, onRepay }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Sorting State
  const [sortConfig, setSortConfig] = useState<{ key: SortKey; direction: SortDirection } | null>(null);

  // Repayment Modal State
  const [isRepayModalOpen, setIsRepayModalOpen] = useState(false);
  const [selectedLoanForRepayment, setSelectedLoanForRepayment] = useState<Loan | null>(null);
  const [repayAmount, setRepayAmount] = useState<string>('');

  const isAdmin = currentUser.role === 'ADMIN';

  // Form State for Create Loan
  const [newLoan, setNewLoan] = useState<Partial<Loan>>({
    amount: 1000,
    interestRate: 5,
    durationMonths: 12,
  });
  const [selectedBorrower, setSelectedBorrower] = useState(currentUser.id);

  // Update selected borrower when modal opens or role changes
  useEffect(() => {
      if (isModalOpen) {
        if (!isAdmin) {
            setSelectedBorrower(currentUser.id);
        } else if (users.length > 0 && (!selectedBorrower || !users.find(u => u.id === selectedBorrower))) {
            setSelectedBorrower(users[0].id);
        }
      }
  }, [isAdmin, currentUser.id, users, selectedBorrower, isModalOpen]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    
    const borrowerId = isAdmin ? selectedBorrower : currentUser.id;
    const borrower = users.find(u => u.id === borrowerId) || (isAdmin ? undefined : currentUser);

    if (!borrower) return;

    const startDateObj = new Date();
    const dueDateObj = new Date(startDateObj);
    dueDateObj.setMonth(dueDateObj.getMonth() + Number(newLoan.durationMonths));

    const loan: Loan = {
      id: `l${Date.now()}`,
      borrowerId: borrower.id,
      borrowerName: borrower.name,
      amount: Number(newLoan.amount),
      interestRate: Number(newLoan.interestRate),
      durationMonths: Number(newLoan.durationMonths),
      startDate: startDateObj.toISOString().split('T')[0],
      dueDate: dueDateObj.toISOString().split('T')[0],
      status: LoanStatus.PENDING,
      paidAmount: 0,
    };
    onCreateLoan(loan);
    setIsModalOpen(false);
    setNewLoan({ amount: 1000, interestRate: 5, durationMonths: 12 });
  };

  const openRepayModal = (loan: Loan) => {
      setSelectedLoanForRepayment(loan);
      setRepayAmount('');
      setIsRepayModalOpen(true);
  };

  const handleRepaySubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (selectedLoanForRepayment && repayAmount) {
          onRepay(selectedLoanForRepayment.id, Number(repayAmount));
          setIsRepayModalOpen(false);
          setSelectedLoanForRepayment(null);
          setRepayAmount('');
      }
  };

  const handleSort = (key: SortKey) => {
    let direction: SortDirection = 'asc';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const filteredAndSortedLoans = useMemo(() => {
    let processed = loans.filter(l => 
        l.borrowerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        l.id.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (sortConfig) {
        processed.sort((a, b) => {
            let aValue: any = a[sortConfig.key as keyof Loan];
            let bValue: any = b[sortConfig.key as keyof Loan];
            
            // Special handling for derived values like 'progress'
            if (sortConfig.key === 'progress') {
                const totalDueA = a.amount * (1 + a.interestRate/100);
                aValue = (a.paidAmount / totalDueA);
                const totalDueB = b.amount * (1 + b.interestRate/100);
                bValue = (b.paidAmount / totalDueB);
            }

            if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
            if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
            return 0;
        });
    }
    return processed;
  }, [loans, searchTerm, sortConfig]);

  const getStatusColor = (status: LoanStatus) => {
    switch(status) {
      case LoanStatus.ACTIVE: return 'bg-emerald-100 text-emerald-700 border border-emerald-200';
      case LoanStatus.PENDING: return 'bg-amber-50 text-amber-700 border border-amber-200';
      case LoanStatus.DEFAULTED: return 'bg-red-100 text-red-700 border border-red-200';
      case LoanStatus.PAID: return 'bg-blue-100 text-blue-700 border border-blue-200';
      default: return 'bg-slate-100 text-slate-700';
    }
  };

  const SortIcon = ({ columnKey }: { columnKey: SortKey }) => {
      if (sortConfig?.key !== columnKey) return <ArrowUpDown className="w-3 h-3 text-slate-300 ml-1 opacity-0 group-hover:opacity-50 transition-opacity" />;
      return sortConfig.direction === 'asc' 
        ? <ArrowUp className="w-3 h-3 text-emerald-600 ml-1" />
        : <ArrowDown className="w-3 h-3 text-emerald-600 ml-1" />;
  };

  const SortHeader = ({ label, sortKey, align = 'left' }: { label: string, sortKey: SortKey, align?: 'left' | 'right' }) => (
      <th 
        className={`px-6 py-4 cursor-pointer group select-none hover:bg-slate-100 transition-colors ${align === 'right' ? 'text-right' : 'text-left'}`}
        onClick={() => handleSort(sortKey)}
      >
        <div className={`flex items-center gap-1 ${align === 'right' ? 'justify-end' : 'justify-start'}`}>
            {label}
            <SortIcon columnKey={sortKey} />
        </div>
      </th>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
            <h2 className="text-3xl font-bold text-slate-800">{isAdmin ? 'Loan Management' : 'My Loans'}</h2>
            <p className="text-slate-500">{isAdmin ? 'View and manage borrower applications.' : 'View your active loans and application status.'}</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors shadow-sm"
        >
          <Plus className="w-4 h-4" />
          {isAdmin ? 'New Loan' : 'Apply for Loan'}
        </button>
      </div>

      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex items-center gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input 
            type="text" 
            placeholder={isAdmin ? "Search loans or borrowers..." : "Search my loans..."}
            className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-600 font-medium border-b border-slate-200">
              <tr>
                <SortHeader label="Loan ID" sortKey="id" />
                {isAdmin && <SortHeader label="Borrower" sortKey="borrowerName" />}
                <SortHeader label="Amount" sortKey="amount" />
                <SortHeader label="Due Date" sortKey="dueDate" />
                <SortHeader label="Progress" sortKey="progress" />
                <SortHeader label="Status" sortKey="status" />
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredAndSortedLoans.map(loan => {
                const totalDue = loan.amount * (1 + loan.interestRate/100);
                const progress = Math.min((loan.paidAmount / totalDue) * 100, 100);
                const canRepay = (loan.status === LoanStatus.ACTIVE || loan.status === LoanStatus.DEFAULTED);
                
                let progressColor = 'bg-emerald-500';
                if (loan.status === LoanStatus.DEFAULTED) progressColor = 'bg-red-500';
                else if (loan.status === LoanStatus.PENDING) progressColor = 'bg-slate-300';
                else if (progress < 30 && loan.status === LoanStatus.ACTIVE) progressColor = 'bg-amber-500';

                return (
                  <tr key={loan.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 font-mono text-slate-500">#{loan.id}</td>
                    {isAdmin && <td className="px-6 py-4 font-medium text-slate-800">{loan.borrowerName}</td>}
                    <td className="px-6 py-4 text-slate-600 font-medium">${loan.amount.toLocaleString()}</td>
                    <td className="px-6 py-4 text-slate-600">{new Date(loan.dueDate).toLocaleDateString()}</td>
                    <td className="px-6 py-4 w-48">
                      <div className="flex items-center gap-3">
                        <div className="flex-1 h-3 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
                            <div 
                                className={`h-full rounded-full transition-all duration-500 ${progressColor}`} 
                                style={{ width: `${progress}%` }}
                            ></div>
                        </div>
                        <span className="text-xs font-medium text-slate-500 w-9 text-right">{progress.toFixed(0)}%</span>
                      </div>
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
                       <div className="flex justify-end gap-2 items-center">
                          {isAdmin && loan.status === LoanStatus.PENDING && (
                            <>
                                <button onClick={() => onUpdateStatus(loan.id, LoanStatus.ACTIVE)} className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors" title="Approve">
                                    <Check className="w-4 h-4" />
                                </button>
                                <button className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Reject">
                                    <X className="w-4 h-4" />
                                </button>
                            </>
                          )}
                          {canRepay && (
                              <button 
                                onClick={() => openRepayModal(loan)}
                                className="flex items-center gap-1 px-3 py-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors text-xs font-medium border border-blue-200/50 shadow-sm hover:shadow-md"
                              >
                                  <Wallet className="w-3 h-3" /> Repay
                              </button>
                          )}
                          {!canRepay && (!isAdmin || loan.status !== LoanStatus.PENDING) && (
                              <span className="text-slate-300 text-xs">-</span>
                          )}
                       </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {filteredAndSortedLoans.length === 0 && (
              <div className="p-8 text-center text-slate-400">No loans found matching your search.</div>
          )}
        </div>
      </div>

      {/* Create Loan Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/80">
              <h3 className="text-xl font-bold text-slate-800">{isAdmin ? 'Create Loan Record' : 'Loan Application'}</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="p-6 space-y-5">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Borrower</label>
                <div className="relative">
                    <UserIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    {isAdmin ? (
                        <select 
                        className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none bg-white transition-all"
                        value={selectedBorrower}
                        onChange={e => setSelectedBorrower(e.target.value)}
                        >
                        {users.map(u => (
                            <option key={u.id} value={u.id}>{u.name} ({u.email})</option>
                        ))}
                        </select>
                    ) : (
                        <input 
                             type="text" 
                             value={currentUser.name} 
                             disabled 
                             className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-xl bg-slate-50 text-slate-500 font-medium"
                        />
                    )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">Amount</label>
                    <div className="relative">
                        <DollarSign className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input 
                            type="number" 
                            className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all"
                            value={newLoan.amount}
                            onChange={e => setNewLoan({...newLoan, amount: Number(e.target.value)})}
                            min="100"
                            placeholder="Ex: 5000"
                        />
                    </div>
                </div>
                <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">Interest Rate (%)</label>
                    <div className="relative">
                        <Percent className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input 
                            type="number" 
                            className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all"
                            value={newLoan.interestRate}
                            onChange={e => setNewLoan({...newLoan, interestRate: Number(e.target.value)})}
                            step="0.1"
                            placeholder="Ex: 5"
                        />
                    </div>
                </div>
              </div>
              
              <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Duration (Months)</label>
                  <div className="relative">
                      <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <input 
                          type="number" 
                          className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all"
                          value={newLoan.durationMonths}
                          onChange={e => setNewLoan({...newLoan, durationMonths: Number(e.target.value)})}
                          min="1"
                      />
                  </div>
              </div>
              
              <div className="pt-4 flex gap-3">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 px-4 py-3 text-slate-600 font-medium bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors">Cancel</button>
                <button type="submit" className="flex-1 px-4 py-3 text-white font-medium bg-emerald-600 hover:bg-emerald-700 rounded-xl transition-colors shadow-lg shadow-emerald-200">
                    {isAdmin ? 'Create Loan' : 'Submit Application'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Repayment Modal */}
      {isRepayModalOpen && selectedLoanForRepayment && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
             <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/80">
               <h3 className="text-xl font-bold text-slate-800">Record Repayment</h3>
               <button onClick={() => setIsRepayModalOpen(false)} className="text-slate-400 hover:text-slate-600 transition-colors">
                 <X className="w-5 h-5" />
               </button>
             </div>
             <div className="p-6">
                <div className="mb-6 bg-slate-50 p-4 rounded-xl border border-slate-100">
                   <div className="flex justify-between text-sm mb-2">
                      <span className="text-slate-500">Loan ID:</span>
                      <span className="font-mono text-slate-700">#{selectedLoanForRepayment.id}</span>
                   </div>
                   <div className="flex justify-between text-sm mb-2">
                      <span className="text-slate-500">Total Due:</span>
                      <span className="font-medium text-slate-800">${(selectedLoanForRepayment.amount * (1 + selectedLoanForRepayment.interestRate/100)).toLocaleString()}</span>
                   </div>
                   <div className="flex justify-between text-sm">
                      <span className="text-slate-500">Remaining Balance:</span>
                      <span className="font-bold text-emerald-600">
                        ${((selectedLoanForRepayment.amount * (1 + selectedLoanForRepayment.interestRate/100)) - selectedLoanForRepayment.paidAmount).toLocaleString()}
                      </span>
                   </div>
                </div>

                <form onSubmit={handleRepaySubmit} className="space-y-4">
                   <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-2">Repayment Amount</label>
                      <div className="relative">
                          <DollarSign className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                          <input 
                              type="number"
                              autoFocus
                              required
                              max={(selectedLoanForRepayment.amount * (1 + selectedLoanForRepayment.interestRate/100)) - selectedLoanForRepayment.paidAmount}
                              step="0.01"
                              className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none text-lg font-medium"
                              placeholder="0.00"
                              value={repayAmount}
                              onChange={(e) => setRepayAmount(e.target.value)}
                          />
                      </div>
                   </div>
                   
                   <div className="pt-2 flex gap-3">
                      <button type="button" onClick={() => setIsRepayModalOpen(false)} className="flex-1 px-4 py-3 text-slate-600 font-medium bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors">Cancel</button>
                      <button type="submit" className="flex-1 px-4 py-3 text-white font-medium bg-blue-600 hover:bg-blue-700 rounded-xl transition-colors shadow-lg shadow-blue-200 flex items-center justify-center gap-2">
                          <Wallet className="w-4 h-4" />
                          Confirm Payment
                      </button>
                   </div>
                </form>
             </div>
          </div>
        </div>
      )}
    </div>
  );
};
