import { GoogleGenAI } from "@google/genai";
import { Loan, Transaction } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const GeminiService = {
  generateRiskReport: async (loan: Loan, transactions: Transaction[]): Promise<string> => {
    const relevantTxs = transactions.filter(t => t.loanId === loan.id || t.userId === loan.borrowerId);
    
    const prompt = `
      You are a senior financial risk analyst for a microfinance institution.
      Please write a detailed Credit Risk Assessment Report for the following loan and borrower history.
      
      **Loan Details:**
      ${JSON.stringify(loan, null, 2)}
      
      **Transaction History:**
      ${JSON.stringify(relevantTxs, null, 2)}
      
      **Instructions:**
      1. Analyze the repayment behavior.
      2. Calculate the debt-to-income ratio (estimate if data missing, assume monthly income is 5x average repayment).
      3. Assess the risk level (Low, Medium, High).
      4. Provide recommendations for future lending.
      5. Format the output in clean Markdown with headers.
      6. Keep it professional and concise.
    `;

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
      });
      return response.text || "Failed to generate report.";
    } catch (error) {
      console.error("Gemini API Error:", error);
      return "Error generating report. Please check API key and try again.";
    }
  },

  generateGeneralSummary: async (loans: Loan[], transactions: Transaction[]): Promise<string> => {
      const activeLoans = loans.filter(l => l.status === 'ACTIVE').length;
      const defaulted = loans.filter(l => l.status === 'DEFAULTED').length;
      const totalDisbursed = loans.reduce((acc, curr) => acc + curr.amount, 0);

      const prompt = `
        You are a microfinance portfolio manager. 
        Generate a weekly Portfolio Performance Summary based on the following aggregate metrics.
        
        - Total Loans Count: ${loans.length}
        - Active Loans: ${activeLoans}
        - Defaulted Loans: ${defaulted}
        - Total Disbursed Volume: $${totalDisbursed}
        - Recent Transactions (last 5): ${JSON.stringify(transactions.slice(0, 5))}
        
        Write a brief, executive summary (approx 150 words) highlighting health of the portfolio and any areas of concern. Use Markdown.
      `;

       try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
      });
      return response.text || "Failed to generate summary.";
    } catch (error) {
      console.error("Gemini API Error:", error);
      return "Error generating summary.";
    }
  }
};