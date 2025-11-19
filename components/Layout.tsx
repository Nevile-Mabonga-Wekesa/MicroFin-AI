
import React, { ReactNode } from 'react';
import { LayoutDashboard, DollarSign, Users, FileText, LogOut, PiggyBank, Film, Zap, Building2, User } from 'lucide-react';

interface LayoutProps {
  children: ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onLogout: () => void;
  userRole: string;
  userName: string;
  marketingPoints: number;
}

export const Layout: React.FC<LayoutProps> = ({ children, activeTab, setActiveTab, onLogout, userRole, userName, marketingPoints }) => {
  const isAdmin = userRole === 'ADMIN';
  
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'loans', label: isAdmin ? 'Client Loans' : 'My Loans', icon: DollarSign },
    { id: 'transactions', label: 'Transactions', icon: PiggyBank },
    { id: 'veo', label: 'Veo Studio', icon: Film },
    ...(isAdmin ? [{ id: 'reports', label: 'AI Reports', icon: FileText }] : []),
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row font-sans text-slate-900">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-slate-900 text-white flex flex-col shadow-xl">
        <div className="p-6 border-b border-slate-800 flex items-center gap-3">
          <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center shadow-lg shadow-emerald-500/20">
            <Building2 className="text-white w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight leading-none">MicroFin AI</h1>
            <span className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold">
                {isAdmin ? 'Agency Portal' : 'Client Portal'}
            </span>
          </div>
        </div>
        
        <div className="p-4">
            <div className="mb-4 px-4 py-4 bg-slate-800/50 border border-slate-700 rounded-xl backdrop-blur-sm">
                <div className="flex items-center gap-3 mb-2">
                     <div className={`w-8 h-8 rounded-full flex items-center justify-center ${isAdmin ? 'bg-purple-500/20 text-purple-300' : 'bg-emerald-500/20 text-emerald-300'}`}>
                        {isAdmin ? <Building2 className="w-4 h-4" /> : <User className="w-4 h-4" />}
                     </div>
                     <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm truncate">{userName}</p>
                        <p className={`text-[10px] uppercase font-bold tracking-wider ${isAdmin ? 'text-purple-400' : 'text-emerald-400'}`}>
                            {isAdmin ? 'Agency Admin' : 'Client Account'}
                        </p>
                     </div>
                </div>
                
                {/* Marketing Points Badge */}
                <div className="mt-3 px-3 py-2 bg-indigo-900/40 border border-indigo-500/20 rounded-lg flex items-center justify-between group cursor-help relative overflow-hidden" title="Use points for AI automation tasks">
                    <div className="absolute inset-0 bg-indigo-500/5"></div>
                    <div className="flex items-center gap-2 relative z-10">
                        <Zap className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
                        <span className="text-xs font-medium text-indigo-200">Points</span>
                    </div>
                    <span className="text-sm font-bold text-white relative z-10">{marketingPoints.toLocaleString()}</span>
                </div>
            </div>
        </div>

        <nav className="flex-1 px-2 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 group ${
                  isActive 
                    ? 'bg-emerald-600 text-white shadow-md shadow-emerald-900/20' 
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
            className="w-full flex items-center gap-3 px-4 py-3 text-slate-400 hover:text-red-400 hover:bg-slate-800/50 rounded-lg transition-colors"
          >
            <LogOut className="w-5 h-5" />
            <span className="font-medium">Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto h-screen bg-slate-50">
        <div className="p-6 md:p-10 max-w-7xl mx-auto">
           {children}
        </div>
      </main>
    </div>
  );
};
