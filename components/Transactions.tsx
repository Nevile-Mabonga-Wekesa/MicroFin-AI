import React, { useState, useMemo } from 'react';
import { Transaction, TransactionType, User } from '../types';
import { ArrowUpRight, ArrowDownLeft, Filter, X, Calendar, User as UserIcon, Tag } from 'lucide-react';

interface TransactionProps {
  transactions: Transaction[];
  users: User[];
  userRole: string;
}

export const TransactionHistory: React.FC<TransactionProps> = ({ transactions, users, userRole }) => {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('ALL');
  const [userFilter, setUserFilter] = useState<string>('ALL');

  const filteredTransactions = useMemo(() => {
    return transactions.filter(tx => {
      const txDate = new Date(tx.date);
      const start = startDate ? new Date(startDate) : null;
      const end = endDate ? new Date(endDate) : null;
      
      if (start && txDate < start) return false;
      if (end) {
          end.setHours(23, 59, 59, 999);
          if (txDate > end) return false;
      }

      if (typeFilter !== 'ALL' && tx.type !== typeFilter) return false;
      if (userFilter !== 'ALL' && tx.userId !== userFilter) return false;

      return true;
    });
  }, [transactions, startDate, endDate, typeFilter, userFilter]);

  const clearFilters = () => {
    setStartDate('');
    setEndDate('');
    setTypeFilter('ALL');
    setUserFilter('ALL');
  };

  const hasFilters = startDate || endDate || typeFilter !== 'ALL' || userFilter !== 'ALL';

  return (
    <div className="space-y-6">
      <header className="flex justify-between items-end">
        <div>
            <h2 className="text-3xl font-bold text-slate-800">Transactions</h2>
            <p className="text-slate-500">Real-time financial activity log.</p>
        </div>
      </header>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100">
        <div className="flex items-center gap-2 mb-4 text-slate-700 font-medium">
            <Filter className="w-4 h-4" />
            <span>Filter Transactions</span>
            {hasFilters && (
                <button onClick={clearFilters} className="text-xs text-red-500 hover:text-red-700 flex items-center gap-1 ml-2">
                    <X className="w-3 h-3" /> Clear
                </button>
            )}
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
             {/* Date Range */}
             <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500 uppercase">From</label>
                <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input 
                        type="date" 
                        className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500/20 outline-none"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                    />
                </div>
             </div>

             <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500 uppercase">To</label>
                <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input 
                        type="date" 
                        className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500/20 outline-none"
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                    />
                </div>
             </div>

             {/* Type Filter */}
             <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500 uppercase">Type</label>
                <div className="relative">
                    <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <select 
                        className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500/20 outline-none bg-white appearance-none"
                        value={typeFilter}
                        onChange={(e) => setTypeFilter(e.target.value)}
                    >
                        <option value="ALL">All Types</option>
                        {Object.values(TransactionType).map(t => (
                            <option key={t} value={t}>{t}</option>
                        ))}
                    </select>
                </div>
             </div>

             {/* User Filter */}
             <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500 uppercase">User</label>
                <div className="relative">
                    <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <select 
                        className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500/20 outline-none bg-white appearance-none"
                        value={userFilter}
                        onChange={(e) => setUserFilter(e.target.value)}
                        disabled={userRole !== 'ADMIN'}
                    >
                        <option value="ALL">All Users</option>
                        {users.map(u => (
                            <option key={u.id} value={u.id}>{u.name}</option>
                        ))}
                    </select>
                </div>
             </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-slate-600 font-medium border-b border-slate-200">
            <tr>
              <th className="px-6 py-4">Date</th>
              <th className="px-6 py-4">Transaction ID</th>
              <th className="px-6 py-4">User</th>
              <th className="px-6 py-4">Type</th>
              <th className="px-6 py-4">Description</th>
              <th className="px-6 py-4 text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredTransactions.map(tx => {
              const isPositive = tx.type === TransactionType.REPAYMENT || tx.type === TransactionType.DEPOSIT;
              return (
                <tr key={tx.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 text-slate-500">{new Date(tx.date).toLocaleDateString()}</td>
                  <td className="px-6 py-4 font-mono text-xs text-slate-400">{tx.id}</td>
                  <td className="px-6 py-4 font-medium text-slate-800">{tx.userName}</td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium ${
                      isPositive ? 'bg-blue-50 text-blue-700' : 'bg-orange-50 text-orange-700'
                    }`}>
                      {tx.type}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-slate-600">{tx.description}</td>
                  <td className={`px-6 py-4 text-right font-medium ${isPositive ? 'text-emerald-600' : 'text-slate-800'}`}>
                    <div className="flex items-center justify-end gap-1">
                      {isPositive ? <ArrowDownLeft className="w-3 h-3" /> : <ArrowUpRight className="w-3 h-3 text-slate-400" />}
                      ${tx.amount.toLocaleString()}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        </div>
         {filteredTransactions.length === 0 && (
              <div className="p-8 text-center text-slate-400">No transactions found matching your filters.</div>
          )}
      </div>
    </div>
  );
};
