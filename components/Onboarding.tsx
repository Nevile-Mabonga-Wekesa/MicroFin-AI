import React, { useState } from 'react';
import { User } from '../types';
import { CheckCircle, ChevronRight } from 'lucide-react';

interface OnboardingProps {
  onComplete: (user: User) => void;
}

export const Onboarding: React.FC<OnboardingProps> = ({ onComplete }) => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    role: 'ADMIN' as const
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newUser: User = {
      id: `u${Date.now()}`,
      ...formData
    };
    // Simulate loading
    setTimeout(() => {
        onComplete(newUser);
    }, 800);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-xl overflow-hidden">
        {/* Header Image Area */}
        <div className="h-32 bg-gradient-to-br from-emerald-600 to-teal-800 flex items-center justify-center relative overflow-hidden">
           <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
           <h1 className="text-3xl font-bold text-white relative z-10">MicroFin AI</h1>
        </div>

        <div className="p-8">
           {step === 1 && (
             <div className="space-y-6">
                <div className="text-center">
                    <h2 className="text-2xl font-bold text-slate-800">Welcome</h2>
                    <p className="text-slate-500 mt-1">Manage your microfinance portfolio with intelligent insights.</p>
                </div>
                
                <button 
                    onClick={() => setStep(2)}
                    className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-medium transition-all flex items-center justify-center gap-2 group"
                >
                    Get Started
                    <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>
                
                <p className="text-xs text-center text-slate-400 mt-4">
                    By continuing, you agree to our Terms of Service and Privacy Policy.
                </p>
             </div>
           )}

           {step === 2 && (
             <form onSubmit={handleSubmit} className="space-y-5">
                <div className="text-center mb-6">
                    <h2 className="text-xl font-bold text-slate-800">Create your account</h2>
                    <p className="text-sm text-slate-500">Join thousands of loan officers.</p>
                </div>

                <div className="space-y-1">
                    <label className="text-sm font-medium text-slate-700">Full Name</label>
                    <input 
                        required
                        type="text" 
                        className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all"
                        placeholder="John Doe"
                        value={formData.name}
                        onChange={e => setFormData({...formData, name: e.target.value})}
                    />
                </div>

                <div className="space-y-1">
                    <label className="text-sm font-medium text-slate-700">Email Address</label>
                    <input 
                        required
                        type="email" 
                        className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all"
                        placeholder="john@microfin.com"
                        value={formData.email}
                        onChange={e => setFormData({...formData, email: e.target.value})}
                    />
                </div>

                <div className="space-y-1">
                    <label className="text-sm font-medium text-slate-700">Role</label>
                    <select 
                        className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none bg-white"
                        value={formData.role}
                        onChange={e => setFormData({...formData, role: e.target.value as 'ADMIN' | 'CLIENT'})}
                    >
                        <option value="ADMIN">Loan Officer / Admin</option>
                        <option value="CLIENT">Client / Borrower</option>
                    </select>
                </div>

                <button 
                    type="submit"
                    className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-medium transition-all shadow-lg shadow-emerald-200 mt-4"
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