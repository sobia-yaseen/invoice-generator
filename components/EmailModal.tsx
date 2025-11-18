import React, { useState, useEffect } from 'react';
import { InvoiceData, Branding } from '../types';

interface EmailModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSend: () => void;
  invoice: InvoiceData;
  branding: Branding;
}

const formatCurrency = (amount: number, currency: string) => {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(amount);
};

const formatDate = (dateString: string) => {
    if (!dateString) return 'N/A';
    const date = new Date(`${dateString}T00:00:00`);
    const options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Intl.DateTimeFormat('en-US', options).format(date);
};

const EmailModal: React.FC<EmailModalProps> = ({ isOpen, onClose, onSend, invoice, branding }) => {
  const [to, setTo] = useState('');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [isSending, setIsSending] = useState(false);

  useEffect(() => {
    if (invoice) {
      const subtotal = invoice.items.reduce((acc, i) => acc + i.price * i.quantity, 0);
      const total = subtotal * (1 + invoice.taxRate / 100);
      const totalFormatted = formatCurrency(total, invoice.currency);
      const dueDateFormatted = formatDate(invoice.dueDate);
      
      setTo(invoice.client.email);
      setSubject(`Invoice ${invoice.invoiceNumber} from ${branding.companyName}`);
      setBody(`Dear ${invoice.client.name},\n\nPlease find your invoice (${invoice.invoiceNumber}) attached for a total of ${totalFormatted}.\n\nThe due date for this invoice is ${dueDateFormatted}.\n\nWe appreciate your prompt payment.\n\nThank you for your business!\n\nBest regards,\n${branding.companyName}`);
    }
  }, [invoice, branding]);

  const handleSend = () => {
    setIsSending(true);
    // Simulate API call
    setTimeout(() => {
      onSend();
      setIsSending(false);
    }, 1000);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 transition-opacity duration-300" aria-labelledby="modal-title" role="dialog" aria-modal="true">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col transform transition-all duration-300 scale-95 opacity-0 animate-fade-in-scale">
        <header className="flex items-center justify-between p-5 border-b border-slate-200 flex-shrink-0">
          <h2 id="modal-title" className="text-lg font-semibold text-slate-800">Send Invoice</h2>
          <button onClick={onClose} className="p-1 rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </header>
        <main className="p-6 overflow-y-auto flex-grow space-y-4">
          <div>
            <label htmlFor="email-to" className="block text-sm font-medium text-slate-600 mb-1">To:</label>
            <input
              id="email-to"
              type="email"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              className="block w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg shadow-sm sm:text-sm"
              readOnly
            />
          </div>
          <div>
            <label htmlFor="email-subject" className="block text-sm font-medium text-slate-600 mb-1">Subject:</label>
            <input
              id="email-subject"
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="block w-full px-3 py-2 bg-white border border-slate-300 rounded-lg shadow-sm sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div>
            <label htmlFor="email-body" className="block text-sm font-medium text-slate-600 mb-1">Body:</label>
            <textarea
              id="email-body"
              rows={10}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              className="block w-full px-3 py-2 bg-white border border-slate-300 rounded-lg shadow-sm sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
            />
          </div>
        </main>
        <footer className="flex justify-end items-center gap-3 p-5 border-t border-slate-200 bg-slate-50/70 flex-shrink-0">
          <button
            onClick={onClose}
            className="px-4 py-2 border border-slate-300 bg-white text-sm font-semibold rounded-lg shadow-sm text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition"
          >
            Cancel
          </button>
          <button
            onClick={handleSend}
            disabled={isSending}
            style={{ backgroundColor: branding.color }}
            className="inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-semibold rounded-lg shadow-sm text-white hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSending ? (
              <>
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Sending...
              </>
            ) : 'Send Email'}
          </button>
        </footer>
      </div>
       <style>{`
        @keyframes fadeInScale {
          from { opacity: 0; transform: scale(.95); }
          to { opacity: 1; transform: scale(1); }
        }
        .animate-fade-in-scale {
            animation: fadeInScale 0.2s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default EmailModal;
