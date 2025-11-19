import React from 'react';
import { Transaction, TransactionType } from '../types';
import { ArrowUpRight, ArrowDownLeft } from 'lucide-react';

interface TransactionProps {
  transactions: Transaction[];
}

export const TransactionHistory: React.FC<TransactionProps> = ({ transactions }) => {
  return (
    <div className="space-y-6">
      <header>
        <h2 className="text-3xl font-bold text-slate-800">Transactions</h2>
        <p className="text-slate-500">Real-time financial activity log.</p>
      </header>

      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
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
            {transactions.map(tx => {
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
         {transactions.length === 0 && (
              <div className="p-8 text-center text-slate-400">No transactions recorded yet.</div>
          )}
      </div>
    </div>
  );
};