import React, { useState, useEffect, useMemo } from 'react';
import { InvoiceData } from '../types';
import { GoogleGenAI } from '@google/genai';

interface ReminderModalProps {
  isOpen: boolean;
  onClose: () => void;
  upcomingInvoices: InvoiceData[];
  overdueInvoices: InvoiceData[];
  onSendReminders: (selectedInvoices: InvoiceData[]) => void;
}

const formatCurrency = (amount: number, currency: string) => {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(amount);
};

const formatDate = (dateString: string) => {
    if (!dateString) return 'N/A';
    const date = new Date(`${dateString}T00:00:00`);
    const options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Intl.DateTimeFormat('en-US', options).format(date);
};

const InvoiceList: React.FC<{
    title: string;
    invoices: InvoiceData[];
    selectedInvoices: Record<string, boolean>;
    onSelectionChange: (id: string, isSelected: boolean) => void;
    onSelectAll: (isSelected: boolean) => void;
    isOverdue?: boolean;
}> = ({ title, invoices, selectedInvoices, onSelectionChange, onSelectAll, isOverdue = false }) => {
    const areAllSelected = invoices.length > 0 && invoices.every(inv => selectedInvoices[inv.id]);
    if (invoices.length === 0) return null;

    return (
        <div className="rounded-lg border border-slate-200 bg-slate-50/50">
            <header className="flex items-center justify-between p-3 border-b border-slate-200">
                <h4 className="font-semibold text-slate-700">{title} ({invoices.length})</h4>
                <div className="flex items-center">
                    <input
                        type="checkbox"
                        id={`select-all-${title}`}
                        className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                        checked={areAllSelected}
                        onChange={(e) => onSelectAll(e.target.checked)}
                    />
                    <label htmlFor={`select-all-${title}`} className="ml-2 text-sm text-slate-600">Select All</label>
                </div>
            </header>
            <ul className="divide-y divide-slate-200 max-h-48 overflow-y-auto">
                {invoices.map(inv => (
                    <li key={inv.id} className="p-3 flex items-start gap-3">
                        <input
                            type="checkbox"
                            id={`inv-${inv.id}`}
                            className="mt-1 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                            checked={!!selectedInvoices[inv.id]}
                            onChange={(e) => onSelectionChange(inv.id, e.target.checked)}
                        />
                        <label htmlFor={`inv-${inv.id}`} className="flex-grow text-sm">
                            <div className="flex justify-between font-medium text-slate-800">
                                <span>{inv.client.name}</span>
                                <span>{formatCurrency(inv.items.reduce((sum, item) => sum + item.quantity * item.price, 0) * (1 + inv.taxRate / 100), inv.currency)}</span>
                            </div>
                            <div className={`flex justify-between text-xs ${isOverdue ? 'text-red-600' : 'text-slate-500'}`}>
                                <span>#{inv.invoiceNumber}</span>
                                <span>Due: {formatDate(inv.dueDate)}</span>
                            </div>
                        </label>
                    </li>
                ))}
            </ul>
        </div>
    );
}

const ReminderModal: React.FC<ReminderModalProps> = ({ isOpen, onClose, upcomingInvoices, overdueInvoices, onSendReminders }) => {
    const [selectedInvoices, setSelectedInvoices] = useState<Record<string, boolean>>({});
    const [templates, setTemplates] = useState<{ upcoming: string; overdue: string } | null>(null);
    const [isLoadingTemplates, setIsLoadingTemplates] = useState(false);
    const [isSending, setIsSending] = useState(false);
    const [showPreviews, setShowPreviews] = useState(false);

    const allInvoices = useMemo(() => [...overdueInvoices, ...upcomingInvoices], [overdueInvoices, upcomingInvoices]);

    useEffect(() => {
        if (isOpen) {
            // Pre-select all invoices when modal opens
            const initialSelection = allInvoices.reduce((acc, inv) => {
                acc[inv.id] = true;
                return acc;
            }, {} as Record<string, boolean>);
            setSelectedInvoices(initialSelection);

            // Fetch email templates
            const generateTemplates = async () => {
                setIsLoadingTemplates(true);
                try {
                    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
                    
                    const upcomingPrompt = "Write a short, professional, and friendly email reminder for an upcoming invoice payment. The tone should be polite. The email should be concise. Include the following placeholders exactly as written: [Client Name], [Company Name], [Invoice Number], [Due Date], and [Amount]. Do not add any introductory or concluding text around the email body itself.";
                    const overduePrompt = "Write a short, professional email reminder for an overdue invoice. The tone should be firm but polite. The email should be concise. Mention that the payment is now past its due date. Include the following placeholders exactly as written: [Client Name], [Company Name], [Invoice Number], [Original Due Date], and [Amount]. Do not add any introductory or concluding text around the email body itself.";

                    const [upcomingResponse, overdueResponse] = await Promise.all([
                        ai.models.generateContent({ model: 'gemini-2.5-flash', contents: upcomingPrompt }),
                        ai.models.generateContent({ model: 'gemini-2.5-flash', contents: overduePrompt })
                    ]);
                    
                    setTemplates({
                        upcoming: upcomingResponse.text,
                        overdue: overdueResponse.text,
                    });
                } catch (error) {
                    console.error("Error generating email templates:", error);
                    setTemplates({
                        upcoming: "Error generating template. Please check your API key and try again.",
                        overdue: "Error generating template. Please check your API key and try again."
                    });
                } finally {
                    setIsLoadingTemplates(false);
                }
            };

            generateTemplates();
        } else {
            // Reset state on close
            setTemplates(null);
            setShowPreviews(false);
        }
    }, [isOpen, allInvoices]);
    
    const handleSelectionChange = (id: string, isSelected: boolean) => {
        setSelectedInvoices(prev => ({ ...prev, [id]: isSelected }));
    };
    
    const handleSelectAll = (invoices: InvoiceData[], isSelected: boolean) => {
        const newSelection = invoices.reduce((acc, inv) => {
            acc[inv.id] = isSelected;
            return acc;
        }, {} as Record<string, boolean>);
        setSelectedInvoices(prev => ({...prev, ...newSelection}));
    };
    
    const selectedCount = Object.values(selectedInvoices).filter(Boolean).length;
    
    const handleSend = () => {
        setIsSending(true);
        const invoicesToSend = allInvoices.filter(inv => selectedInvoices[inv.id]);
        
        // Simulate API call
        setTimeout(() => {
            onSendReminders(invoicesToSend);
            setIsSending(false);
        }, 1000);
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4" aria-labelledby="modal-title" role="dialog" aria-modal="true">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col transform transition-all duration-300 scale-95 opacity-0 animate-fade-in-scale">
                <header className="flex items-center justify-between p-5 border-b border-slate-200 flex-shrink-0">
                    <h2 id="modal-title" className="text-lg font-semibold text-slate-800">Send Payment Reminders</h2>
                    <button onClick={onClose} className="p-1 rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                </header>

                <main className="p-6 overflow-y-auto flex-grow space-y-6">
                    <p className="text-sm text-slate-600">Select the invoices for which you'd like to send a reminder. Email content will be adjusted for overdue vs. upcoming invoices.</p>
                    <div className="space-y-4">
                        <InvoiceList
                            title="Overdue Invoices"
                            invoices={overdueInvoices}
                            selectedInvoices={selectedInvoices}
                            onSelectionChange={handleSelectionChange}
                            onSelectAll={(isSelected) => handleSelectAll(overdueInvoices, isSelected)}
                            isOverdue
                        />
                        <InvoiceList
                            title="Upcoming Reminders"
                            invoices={upcomingInvoices}
                            selectedInvoices={selectedInvoices}
                            onSelectionChange={handleSelectionChange}
                            onSelectAll={(isSelected) => handleSelectAll(upcomingInvoices, isSelected)}
                        />
                    </div>
                    <div>
                        <button onClick={() => setShowPreviews(!showPreviews)} className="text-sm font-semibold text-indigo-600 hover:text-indigo-800">
                           {showPreviews ? 'Hide' : 'Show'} Email Previews {showPreviews ? '▲' : '▼'}
                        </button>
                        {showPreviews && (
                            <div className="mt-3 space-y-4">
                                {isLoadingTemplates ? <p className="text-sm text-slate-500">Generating previews with AI...</p> : templates && (
                                    <>
                                        <div className="p-3 border rounded-lg bg-slate-50">
                                            <h5 className="font-semibold text-xs uppercase text-slate-500 mb-2">Upcoming Reminder Template</h5>
                                            <p className="text-sm text-slate-700 whitespace-pre-wrap">{templates.upcoming}</p>
                                        </div>
                                        <div className="p-3 border rounded-lg bg-slate-50">
                                            <h5 className="font-semibold text-xs uppercase text-slate-500 mb-2">Overdue Reminder Template</h5>
                                            <p className="text-sm text-slate-700 whitespace-pre-wrap">{templates.overdue}</p>
                                        </div>
                                    </>
                                )}
                            </div>
                        )}
                    </div>
                </main>
                
                <footer className="flex justify-end items-center gap-3 p-5 border-t border-slate-200 bg-slate-50/70 flex-shrink-0">
                    <button onClick={onClose} className="px-4 py-2 border border-slate-300 bg-white text-sm font-semibold rounded-lg shadow-sm text-slate-700 hover:bg-slate-50 transition">Cancel</button>
                    <button
                        onClick={handleSend}
                        disabled={isSending || selectedCount === 0}
                        className="inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-semibold rounded-lg shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 transition disabled:opacity-50"
                    >
                         {isSending ? 'Sending...' : `Send ${selectedCount} Reminder${selectedCount !== 1 ? 's' : ''}`}
                    </button>
                </footer>
            </div>
            <style>{`
                @keyframes fadeInScale { from { opacity: 0; transform: scale(.95); } to { opacity: 1; transform: scale(1); } }
                .animate-fade-in-scale { animation: fadeInScale 0.2s ease-out forwards; }
            `}</style>
        </div>
    );
};

export default ReminderModal;