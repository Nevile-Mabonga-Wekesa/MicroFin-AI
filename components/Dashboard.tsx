import React, { useMemo } from 'react';
import { Loan, Transaction, LoanStatus } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { ArrowUpRight, ArrowDownLeft, Users, CreditCard, AlertCircle } from 'lucide-react';

interface DashboardProps {
  loans: Loan[];
  transactions: Transaction[];
  usersCount: number;
}

export const Dashboard: React.FC<DashboardProps> = ({ loans, transactions, usersCount }) => {
  
  const stats = useMemo(() => {
    const totalLoanValue = loans.reduce((acc, l) => acc + l.amount, 0);
    const totalRepaid = loans.reduce((acc, l) => acc + l.paidAmount, 0);
    const activeLoans = loans.filter(l => l.status === LoanStatus.ACTIVE).length;
    const defaultedLoans = loans.filter(l => l.status === LoanStatus.DEFAULTED).length;
    
    return { totalLoanValue, totalRepaid, activeLoans, defaultedLoans };
  }, [loans]);

  const loanStatusData = useMemo(() => {
      const counts = {
          [LoanStatus.ACTIVE]: 0,
          [LoanStatus.PENDING]: 0,
          [LoanStatus.PAID]: 0,
          [LoanStatus.DEFAULTED]: 0,
      };
      loans.forEach(l => counts[l.status]++);
      return Object.keys(counts).map(key => ({ name: key, value: counts[key as LoanStatus] }));
  }, [loans]);

  const COLORS = ['#10b981', '#f59e0b', '#3b82f6', '#ef4444'];

  const repaymentData = useMemo(() => {
      // Simple mock projection of repayments over last few months based on transactions
      // In a real app, this would aggregate by month
      return transactions
        .filter(t => t.type === 'REPAYMENT')
        .slice(0, 7)
        .map(t => ({ name: new Date(t.date).toLocaleDateString(undefined, {month: 'short', day: 'numeric'}), amount: t.amount }));
  }, [transactions]);

  return (
    <div className="space-y-6">
      <header>
        <h2 className="text-3xl font-bold text-slate-800">Dashboard</h2>
        <p className="text-slate-500">Financial overview and recent activity.</p>
      </header>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-emerald-50 text-emerald-600 rounded-lg">
              <CreditCard className="w-6 h-6" />
            </div>
            <span className="text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">+12%</span>
          </div>
          <p className="text-slate-500 text-sm font-medium">Total Disbursed</p>
          <h3 className="text-2xl font-bold text-slate-800">${stats.totalLoanValue.toLocaleString()}</h3>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
              <ArrowDownLeft className="w-6 h-6" />
            </div>
            <span className="text-xs font-medium text-blue-600 bg-blue-50 px-2 py-1 rounded-full">Repayments</span>
          </div>
          <p className="text-slate-500 text-sm font-medium">Total Repaid</p>
          <h3 className="text-2xl font-bold text-slate-800">${stats.totalRepaid.toLocaleString()}</h3>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-violet-50 text-violet-600 rounded-lg">
              <Users className="w-6 h-6" />
            </div>
          </div>
          <p className="text-slate-500 text-sm font-medium">Active Clients</p>
          <h3 className="text-2xl font-bold text-slate-800">{usersCount}</h3>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-amber-50 text-amber-600 rounded-lg">
              <AlertCircle className="w-6 h-6" />
            </div>
            <span className="text-xs font-medium text-amber-600 bg-amber-50 px-2 py-1 rounded-full">{((stats.defaultedLoans / (loans.length || 1)) * 100).toFixed(1)}% Rate</span>
          </div>
          <p className="text-slate-500 text-sm font-medium">Risk / Defaulted</p>
          <h3 className="text-2xl font-bold text-slate-800">{stats.defaultedLoans} Loans</h3>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Repayment Trends */}
        <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-bold text-slate-800 mb-6">Recent Repayment Inflow</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={repaymentData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} tickFormatter={(value) => `$${value}`} />
                <Tooltip 
                  cursor={{fill: '#f8fafc'}}
                  contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}}
                />
                <Bar dataKey="amount" fill="#10b981" radius={[4, 4, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Loan Distribution */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-bold text-slate-800 mb-6">Loan Status Distribution</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={loanStatusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {loanStatusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
              {loanStatusData.map((item, index) => (
                  <div key={item.name} className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{backgroundColor: COLORS[index % COLORS.length]}}></div>
                      <span className="text-slate-600">{item.name} ({item.value})</span>
                  </div>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
};