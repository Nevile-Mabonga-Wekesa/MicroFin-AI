
import React, { useState, useEffect } from 'react';
import { User } from '../types';
import { DataService } from '../services/mockData';
import { ChevronRight, Zap, LogIn, User as UserIcon, Building2, UserCheck } from 'lucide-react';

interface OnboardingProps {
  onComplete: (user: User) => void;
}

const POINTS_CONFIG = {
    SIGNUP: {
        ADMIN: 1000,
        CLIENT: 200
    }
};

export const Onboarding: React.FC<OnboardingProps> = ({ onComplete }) => {
  const [step, setStep] = useState(1);
  const [existingUsers, setExistingUsers] = useState<User[]>([]);
  const [adminList, setAdminList] = useState<User[]>([]);
  
  const [formData, setFormData] = useState<{
    name: string;
    email: string;
    role: 'ADMIN' | 'CLIENT';
    officerId: string;
  }>({
    name: '',
    email: '',
    role: 'ADMIN',
    officerId: ''
  });

  useEffect(() => {
      const users = DataService.getUsers();
      setExistingUsers(users);
      setAdminList(users.filter(u => u.role === 'ADMIN'));
      
      // Pre-select first admin if available
      const firstAdmin = users.find(u => u.role === 'ADMIN');
      if (firstAdmin) {
          setFormData(prev => ({ ...prev, officerId: firstAdmin.id }));
      }
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Apply specific Sign Up Bonus based on Role
    const signupBonus = formData.role === 'ADMIN' 
        ? POINTS_CONFIG.SIGNUP.ADMIN 
        : POINTS_CONFIG.SIGNUP.CLIENT;

    const newUser: User = {
      id: `u${Date.now()}`,
      name: formData.name,
      email: formData.email,
      role: formData.role,
      marketingPoints: signupBonus,
      // Only clients have officers
      officerId: formData.role === 'CLIENT' ? formData.officerId : undefined
    };
    
    // Simulate loading
    setTimeout(() => {
        onComplete(newUser);
    }, 800);
  };

  const handleQuickLogin = (user: User) => {
      onComplete(user);
  };

  const currentSignupBonus = formData.role === 'ADMIN' 
      ? POINTS_CONFIG.SIGNUP.ADMIN 
      : POINTS_CONFIG.SIGNUP.CLIENT;

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 font-sans">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header Image Area */}
        <div className="h-36 bg-gradient-to-br from-slate-900 to-slate-800 flex flex-col items-center justify-center relative overflow-hidden shrink-0">
           <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
           <div className="w-12 h-12 bg-emerald-500 rounded-xl flex items-center justify-center mb-2 relative z-10 shadow-lg">
                <Building2 className="text-white w-7 h-7" />
           </div>
           <h1 className="text-2xl font-bold text-white relative z-10 tracking-tight">MicroFin AI</h1>
           <p className="text-slate-400 text-xs relative z-10">Agency & Client Portal</p>
        </div>

        <div className="p-8 overflow-y-auto custom-scrollbar">
           {step === 1 && (
             <div className="space-y-6">
                <div className="text-center">
                    <h2 className="text-xl font-bold text-slate-800">Welcome Back</h2>
                    <p className="text-slate-500 mt-1 text-sm">Access your agency dashboard or client portfolio.</p>
                    
                    <div className="mt-4 bg-indigo-50 p-3 rounded-lg inline-flex items-center gap-2 border border-indigo-100">
                         <Zap className="w-4 h-4 text-indigo-600 fill-indigo-600" />
                         <div className="text-xs font-medium text-indigo-800 text-left">
                             <p>New Agency Bonus:</p>
                             <p className="font-bold">1000 Marketing Points</p>
                         </div>
                    </div>
                </div>
                
                <button 
                    onClick={() => setStep(2)}
                    className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-medium transition-all flex items-center justify-center gap-2 group shadow-lg shadow-slate-200"
                >
                    Register New Account
                    <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>

                {/* Quick Login Section */}
                {existingUsers.length > 0 && (
                    <div className="pt-6 border-t border-slate-100">
                        <div className="flex items-center gap-2 mb-3 justify-center">
                            <div className="h-px bg-slate-200 w-12"></div>
                            <p className="text-xs text-slate-400 font-semibold uppercase">Quick Access</p>
                            <div className="h-px bg-slate-200 w-12"></div>
                        </div>
                        <div className="space-y-2">
                            {existingUsers.slice(0, 5).map(user => (
                                <button 
                                    key={user.id}
                                    onClick={() => handleQuickLogin(user)}
                                    className="w-full p-3 flex items-center gap-3 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl transition-colors text-left group"
                                >
                                    <div className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 border-2 ${user.role === 'ADMIN' ? 'bg-purple-50 border-purple-100 text-purple-600' : 'bg-emerald-50 border-emerald-100 text-emerald-600'}`}>
                                        {user.role === 'ADMIN' ? <Building2 className="w-4 h-4" /> : <UserIcon className="w-4 h-4" />}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-bold text-slate-800 truncate">{user.name}</p>
                                        <p className="text-xs text-slate-500 truncate flex items-center gap-1">
                                            {user.role === 'ADMIN' ? 'Agency Admin' : 'Client Account'}
                                            {user.role === 'CLIENT' && user.officerId && (
                                                <span className="text-slate-400">• {existingUsers.find(u => u.id === user.officerId)?.name.split(' ')[0] || 'Unassigned'}</span>
                                            )}
                                        </p>
                                    </div>
                                    <LogIn className="w-4 h-4 text-slate-300 group-hover:text-slate-600 transition-colors" />
                                </button>
                            ))}
                        </div>
                    </div>
                )}
             </div>
           )}

           {step === 2 && (
             <form onSubmit={handleSubmit} className="space-y-5">
                <div className="text-center mb-6">
                    <h2 className="text-xl font-bold text-slate-800">Create Account</h2>
                    <p className="text-sm text-slate-500">Select your account type below.</p>
                </div>

                <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Full Name</label>
                    <input 
                        required
                        type="text" 
                        className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all bg-slate-50 focus:bg-white text-slate-900"
                        placeholder="e.g. Jane Doe"
                        value={formData.name}
                        onChange={e => setFormData({...formData, name: e.target.value})}
                    />
                </div>

                <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Email Address</label>
                    <input 
                        required
                        type="email" 
                        className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all bg-slate-50 focus:bg-white text-slate-900"
                        placeholder="name@company.com"
                        value={formData.email}
                        onChange={e => setFormData({...formData, email: e.target.value})}
                    />
                </div>

                <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Account Type</label>
                    <div className="grid grid-cols-2 gap-3">
                        <button
                            type="button"
                            onClick={() => setFormData({...formData, role: 'ADMIN'})}
                            className={`p-3 rounded-xl border text-sm font-medium flex flex-col items-center gap-2 transition-all ${formData.role === 'ADMIN' ? 'bg-purple-50 border-purple-500 text-purple-700 ring-1 ring-purple-500' : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'}`}
                        >
                            <Building2 className="w-5 h-5" />
                            Agency / Lender
                        </button>
                        <button
                            type="button"
                            onClick={() => setFormData({...formData, role: 'CLIENT'})}
                            className={`p-3 rounded-xl border text-sm font-medium flex flex-col items-center gap-2 transition-all ${formData.role === 'CLIENT' ? 'bg-emerald-50 border-emerald-500 text-emerald-700 ring-1 ring-emerald-500' : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'}`}
                        >
                            <UserIcon className="w-5 h-5" />
                            Client / Borrower
                        </button>
                    </div>
                </div>

                {formData.role === 'CLIENT' && (
                    <div className="space-y-1 animate-in fade-in slide-in-from-top-2 duration-200">
                        <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Assign Agency Officer</label>
                        <div className="relative">
                            <UserCheck className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <select 
                                className="w-full pl-10 pr-4 py-3 rounded-lg border border-slate-200 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none bg-slate-50 focus:bg-white appearance-none text-slate-900"
                                value={formData.officerId}
                                onChange={e => setFormData({...formData, officerId: e.target.value})}
                                required
                            >
                                {adminList.map(admin => (
                                    <option key={admin.id} value={admin.id}>{admin.name}</option>
                                ))}
                                {adminList.length === 0 && <option value="">No agencies available</option>}
                            </select>
                        </div>
                    </div>
                )}

                <div className="bg-indigo-50 p-3 rounded-lg flex items-center gap-2 border border-indigo-100">
                    <Zap className="w-4 h-4 text-indigo-600 fill-indigo-600 shrink-0" />
                    <span className="text-xs font-medium text-indigo-800">
                        Setup Bonus: <span className="font-bold">+{currentSignupBonus} Points</span>
                    </span>
                </div>

                <button 
                    type="submit"
                    className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-medium transition-all shadow-lg shadow-slate-200"
                >
                    Complete Setup
                </button>
                
                <button 
                  type="button" 
                  onClick={() => setStep(1)}
                  className="w-full py-2 text-slate-400 text-sm hover:text-slate-600"
                >
                   Back
                </button>
             </form>
           )}
        </div>
      </div>
    </div>
  );
};
