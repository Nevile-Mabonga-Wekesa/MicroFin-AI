
import React, { useState } from 'react';
import { Loan, Transaction } from '../types';
import { GeminiService } from '../services/geminiService';
import { FileText, Sparkles, Loader2, Download, Zap } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

interface ReportsProps {
  loans: Loan[];
  transactions: Transaction[];
  userPoints: number;
  onConsumePoints: (amount: number) => void;
}

export const Reports: React.FC<ReportsProps> = ({ loans, transactions, userPoints, onConsumePoints }) => {
  const [selectedLoan, setSelectedLoan] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [reportContent, setReportContent] = useState<string>('');
  const [reportType, setReportType] = useState<'RISK' | 'PORTFOLIO'>('RISK');
  
  const REPORT_COST = 25;

  const handleGenerate = async () => {
    if (userPoints < REPORT_COST) return;

    setIsGenerating(true);
    setReportContent('');
    
    try {
      let content = '';
      if (reportType === 'RISK') {
        const loan = loans.find(l => l.id === selectedLoan);
        if (!loan) return;
        content = await GeminiService.generateRiskReport(loan, transactions);
      } else {
        content = await GeminiService.generateGeneralSummary(loans, transactions);
      }
      setReportContent(content);
      onConsumePoints(REPORT_COST);
    } catch (e) {
      console.error(e);
      setReportContent("An error occurred while generating the report.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <header>
        <h2 className="text-3xl font-bold text-slate-800">AI Report Center</h2>
        <p className="text-slate-500">Generate intelligent financial assessments using Gemini 2.5.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Controls */}
        <div className="md:col-span-1 space-y-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 space-y-6">
             
             {/* Balance Check */}
             <div className="flex justify-between items-center p-3 bg-indigo-50 rounded-lg border border-indigo-100">
                <div className="flex items-center gap-2">
                    <Zap className="w-4 h-4 text-indigo-600 fill-indigo-600" />
                    <span className="text-xs font-bold text-indigo-800">Balance</span>
                </div>
                <span className={`text-sm font-bold ${userPoints < REPORT_COST ? 'text-red-500' : 'text-indigo-900'}`}>{userPoints} Pts</span>
             </div>

             <div>
               <label className="block text-sm font-medium text-slate-700 mb-2">Report Type</label>
               <div className="flex flex-col gap-2">
                 <button 
                   onClick={() => setReportType('RISK')}
                   className={`p-3 rounded-lg text-left text-sm font-medium transition-colors border ${reportType === 'RISK' ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-white border-slate-200 text-slate-600 hover:border-emerald-200'}`}
                 >
                   Credit Risk Assessment
                 </button>
                 <button 
                   onClick={() => setReportType('PORTFOLIO')}
                   className={`p-3 rounded-lg text-left text-sm font-medium transition-colors border ${reportType === 'PORTFOLIO' ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-white border-slate-200 text-slate-600 hover:border-emerald-200'}`}
                 >
                   Portfolio Summary
                 </button>
               </div>
             </div>

             {reportType === 'RISK' && (
               <div>
                 <label className="block text-sm font-medium text-slate-700 mb-2">Select Loan Account</label>
                 <select 
                   className="w-full p-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500/20 outline-none text-sm"
                   value={selectedLoan}
                   onChange={(e) => setSelectedLoan(e.target.value)}
                 >
                   <option value="">Select a loan...</option>
                   {loans.map(l => (
                     <option key={l.id} value={l.id}>{l.borrowerName} (${l.amount}) - {l.status}</option>
                   ))}
                 </select>
               </div>
             )}

             <button
               onClick={handleGenerate}
               disabled={isGenerating || (reportType === 'RISK' && !selectedLoan) || userPoints < REPORT_COST}
               className={`w-full py-3 rounded-lg font-medium shadow-md flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all ${
                   userPoints < REPORT_COST
                   ? 'bg-slate-300 text-slate-500'
                   : 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white'
               }`}
             >
               {isGenerating ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
               Generate Report
               <span className="text-xs bg-black/10 px-1.5 rounded font-bold">-{REPORT_COST}</span>
             </button>
             {userPoints < REPORT_COST && (
                <p className="text-xs text-center text-red-500">Insufficient points</p>
             )}
          </div>

          <div className="bg-indigo-50 p-5 rounded-xl border border-indigo-100">
            <h4 className="text-indigo-800 font-semibold flex items-center gap-2 mb-2">
              <Sparkles className="w-4 h-4" />
              AI Insights
            </h4>
            <p className="text-xs text-indigo-600 leading-relaxed">
              Our AI models analyze transaction patterns, repayment frequency, and historical data to predict creditworthiness with high accuracy.
            </p>
          </div>
        </div>

        {/* Output Area */}
        <div className="md:col-span-2">
          <div className="bg-white rounded-xl shadow-sm border border-slate-100 h-[600px] flex flex-col">
            <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <div className="flex items-center gap-2 text-slate-700">
                <FileText className="w-5 h-5 text-slate-400" />
                <span className="font-medium">Generated Report</span>
              </div>
              {reportContent && (
                 <button className="text-slate-400 hover:text-emerald-600 transition-colors">
                    <Download className="w-5 h-5" />
                 </button>
              )}
            </div>
            
            <div className="flex-1 p-8 overflow-y-auto bg-white">
              {!reportContent && !isGenerating && (
                <div className="h-full flex flex-col items-center justify-center text-slate-300">
                  <FileText className="w-16 h-16 mb-4 opacity-20" />
                  <p>Select parameters and click generate to view report</p>
                </div>
              )}
              
              {isGenerating && (
                 <div className="h-full flex flex-col items-center justify-center text-slate-400 space-y-4">
                    <Loader2 className="w-10 h-10 animate-spin text-emerald-500" />
                    <p className="animate-pulse">Analyzing financial data...</p>
                 </div>
              )}

              {reportContent && (
                <div className="prose prose-slate prose-sm max-w-none">
                  {/* We render markdown here */}
                  <ReactMarkdown>{reportContent}</ReactMarkdown>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
