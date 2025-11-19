import React, { ReactNode } from 'react';
import { LayoutDashboard, DollarSign, Users, FileText, LogOut, PiggyBank } from 'lucide-react';

interface LayoutProps {
  children: ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onLogout: () => void;
  userRole: string;
  userName: string;
}

export const Layout: React.FC<LayoutProps> = ({ children, activeTab, setActiveTab, onLogout, userRole, userName }) => {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'loans', label: 'Loans', icon: DollarSign },
    { id: 'transactions', label: 'Transactions', icon: PiggyBank },
    { id: 'reports', label: 'AI Reports', icon: FileText },
  ];

  // Only show Users tab to admin
  // For this demo, we assume everyone sees everything, but good to know
  // if (userRole === 'ADMIN') { ... }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row font-sans text-slate-900">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-slate-900 text-white flex flex-col shadow-xl">
        <div className="p-6 border-b border-slate-800 flex items-center gap-3">
          <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center">
            <DollarSign className="text-white w-5 h-5" />
          </div>
          <h1 className="text-xl font-bold tracking-tight">MicroFin AI</h1>
        </div>
        
        <div className="p-4">
            <div className="mb-6 px-4 py-3 bg-slate-800 rounded-lg">
                <p className="text-xs text-slate-400 uppercase font-semibold mb-1">Logged in as</p>
                <p className="font-medium truncate">{userName}</p>
                <p className="text-xs text-emerald-400">{userRole}</p>
            </div>
        </div>

        <nav className="flex-1 px-2 py-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 group ${
                  isActive 
                    ? 'bg-emerald-600 text-white shadow-md' 
                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-white'}`} />
                <span className="font-medium">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-800">
          <button
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-4 py-3 text-slate-400 hover:text-red-400 hover:bg-slate-800 rounded-lg transition-colors"
          >
            <LogOut className="w-5 h-5" />
            <span className="font-medium">Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto h-screen bg-slate-50">
        <div className="p-8 max-w-7xl mx-auto">
           {children}
        </div>
      </main>
    </div>
  );
};