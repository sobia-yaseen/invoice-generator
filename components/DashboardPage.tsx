import React, { useState, useMemo, useEffect } from 'react';
import { type InvoiceData, type Branding } from '../types';
import ConfirmationModal from './ConfirmationModal';
import EmailModal from './EmailModal';
import ReminderModal from './ReminderModal';
import InvoicePreview from './InvoicePreview';
import { generatePdf } from '../services/pdfService';

interface DashboardPageProps {
  invoices: InvoiceData[];
  branding: Branding;
  onAddNew: () => void;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  onUpdateStatus: (id: string, status: InvoiceData['status']) => void;
  onViewTemplates: () => void;
}

const formatDate = (dateString: string) => {
    if (!dateString) return 'N/A';
    const date = new Date(`${dateString}T00:00:00`);
    const options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Intl.DateTimeFormat('en-US', options).format(date);
};

const formatCurrency = (amount: number, currency: string) => {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(amount);
};

const StatusBadge: React.FC<{ status: InvoiceData['status'] }> = ({ status }) => {
    const baseClasses = 'px-3 py-1 text-xs font-bold leading-none rounded-full inline-flex items-center gap-1.5';
    const dotClass = 'h-1.5 w-1.5 rounded-full';

    switch (status) {
        case 'Paid':
            return <span className={`${baseClasses} bg-green-100 text-green-700`}><span className={`${dotClass} bg-green-500`}></span>Paid</span>;
        case 'Sent':
            return <span className={`${baseClasses} bg-blue-100 text-blue-700`}><span className={`${dotClass} bg-blue-500`}></span>Sent</span>;
        case 'Draft':
        default:
            return <span className={`${baseClasses} bg-slate-100 text-slate-600`}><span className={`${dotClass} bg-slate-400`}></span>Draft</span>;
    }
};

const DashboardPage: React.FC<DashboardPageProps> = ({ invoices, branding, onAddNew, onEdit, onDelete, onUpdateStatus, onViewTemplates }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [sortConfig, setSortConfig] = useState<{ key: keyof InvoiceData | 'clientName' | 'total', direction: 'ascending' | 'descending' } | null>({ key: 'issueDate', direction: 'descending' });
    
    const [invoiceToDelete, setInvoiceToDelete] = useState<InvoiceData | null>(null);
    const [invoiceToSend, setInvoiceToSend] = useState<InvoiceData | null>(null);
    const [invoiceForPdf, setInvoiceForPdf] = useState<InvoiceData | null>(null);
    const [isReminderModalOpen, setIsReminderModalOpen] = useState(false);
    const [pdfLoadingInvoiceId, setPdfLoadingInvoiceId] = useState<string | null>(null);

    const nonTemplateInvoices = useMemo(() => invoices.filter(inv => !inv.isTemplate), [invoices]);

    const filteredAndSortedInvoices = useMemo(() => {
        let filtered = nonTemplateInvoices.filter(invoice =>
            invoice.client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            invoice.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase())
        );

        if (sortConfig !== null) {
            filtered.sort((a, b) => {
                let aValue: any;
                let bValue: any;

                if (sortConfig.key === 'clientName') {
                    aValue = a.client.name;
                    bValue = b.client.name;
                } else if (sortConfig.key === 'total') {
                    aValue = a.items.reduce((sum, item) => sum + item.quantity * item.price, 0) * (1 + a.taxRate / 100);
                    bValue = b.items.reduce((sum, item) => sum + item.quantity * item.price, 0) * (1 + b.taxRate / 100);
                } else {
                    aValue = a[sortConfig.key as keyof InvoiceData];
                    bValue = b[sortConfig.key as keyof InvoiceData];
                }
                
                if (aValue < bValue) {
                    return sortConfig.direction === 'ascending' ? -1 : 1;
                }
                if (aValue > bValue) {
                    return sortConfig.direction === 'ascending' ? 1 : -1;
                }
                return 0;
            });
        }
        return filtered;
    }, [nonTemplateInvoices, searchTerm, sortConfig]);
    
    const { upcomingInvoices, overdueInvoices } = useMemo(() => {
        const upcoming: InvoiceData[] = [];
        const overdue: InvoiceData[] = [];
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const oneWeekFromNow = new Date(today);
        oneWeekFromNow.setDate(today.getDate() + 7);

        nonTemplateInvoices.forEach(inv => {
            if (inv.status === 'Sent') {
                const dueDate = new Date(`${inv.dueDate}T00:00:00`);
                if (dueDate < today) {
                    overdue.push(inv);
                } else if (dueDate >= today && dueDate <= oneWeekFromNow) {
                    upcoming.push(inv);
                }
            }
        });
        return { upcomingInvoices: upcoming, overdueInvoices: overdue };
    }, [nonTemplateInvoices]);

    const canSendReminders = upcomingInvoices.length > 0 || overdueInvoices.length > 0;

    const handleSort = (key: keyof InvoiceData | 'clientName' | 'total') => {
        let direction: 'ascending' | 'descending' = 'ascending';
        if (sortConfig && sortConfig.key === key && sortConfig.direction === 'ascending') {
            direction = 'descending';
        }
        setSortConfig({ key, direction });
    };

    const handleDeleteConfirm = () => {
        if (invoiceToDelete) {
            onDelete(invoiceToDelete.id);
            setInvoiceToDelete(null);
        }
    };
    
    const handleSendConfirm = () => {
        if (invoiceToSend) {
            onUpdateStatus(invoiceToSend.id, 'Sent');
            setInvoiceToSend(null);
        }
    };
    
    const handleDownloadPdf = async (invoice: InvoiceData) => {
        setPdfLoadingInvoiceId(invoice.id);
        setInvoiceForPdf(invoice);
        // We need to wait for the component to render off-screen before generating PDF
        await new Promise(resolve => setTimeout(resolve, 100)); 
        try {
            await generatePdf('invoice-preview', `Invoice-${invoice.invoiceNumber}.pdf`);
        } catch(error) {
            console.error("Failed to generate PDF", error);
            alert("Could not download PDF. Please try again.");
        } finally {
            setInvoiceForPdf(null);
            setPdfLoadingInvoiceId(null);
        }
    };

    const handleSendReminders = (selectedInvoices: InvoiceData[]) => {
        // In a real app, this would trigger emails to be sent.
        alert(`Simulating sending ${selectedInvoices.length} reminder emails.`);
        setIsReminderModalOpen(false);
    };

    return (
        <>
            <ConfirmationModal
                isOpen={!!invoiceToDelete}
                onClose={() => setInvoiceToDelete(null)}
                onConfirm={handleDeleteConfirm}
                title="Delete Invoice"
                message={`Are you sure you want to delete invoice ${invoiceToDelete?.invoiceNumber}? This action cannot be undone.`}
            />
            {invoiceToSend && (
                <EmailModal
                    isOpen={!!invoiceToSend}
                    onClose={() => setInvoiceToSend(null)}
                    onSend={handleSendConfirm}
                    invoice={invoiceToSend}
                    branding={branding}
                />
            )}
            {isReminderModalOpen && (
                <ReminderModal
                    isOpen={isReminderModalOpen}
                    onClose={() => setIsReminderModalOpen(false)}
                    upcomingInvoices={upcomingInvoices}
                    overdueInvoices={overdueInvoices}
                    onSendReminders={handleSendReminders}
                />
            )}
            {invoiceForPdf && (
                <div style={{ position: 'absolute', left: '-9999px', top: '-9999px' }}>
                    <InvoicePreview invoiceData={invoiceForPdf} branding={branding} />
                </div>
            )}
            <div className="max-w-screen-xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
                <header className="mb-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-slate-800">Invoices</h1>
                        <p className="text-slate-500 mt-1">Manage your invoices and track payments.</p>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                        <button
                            onClick={() => setIsReminderModalOpen(true)}
                            className="dashboard-header-btn relative"
                            disabled={!canSendReminders}
                            title={canSendReminders ? "Send reminders for upcoming or overdue invoices" : "No invoices are currently eligible for reminders"}
                        >
                            Send Reminders
                            {canSendReminders && <span className="absolute -top-1 -right-1 flex h-3 w-3"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span><span className="relative inline-flex rounded-full h-3 w-3 bg-primary"></span></span>}
                        </button>
                         <button onClick={onViewTemplates} className="dashboard-header-btn">Recurring Templates</button>
                    </div>
                </header>

                <div className="mb-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div className="relative w-full md:w-72">
                        <input
                            type="text"
                            placeholder="Search by client or invoice #"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="block w-full pl-10 pr-3 py-2 bg-white border border-slate-300 rounded-lg shadow-sm placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary sm:text-sm"
                        />
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <svg className="h-5 w-5 text-slate-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
                            </svg>
                        </div>
                    </div>
                    <button onClick={onAddNew} style={{ backgroundColor: branding.color }} className="w-full md:w-auto text-white font-semibold py-2.5 px-5 rounded-lg shadow-sm hover:opacity-90 transition flex items-center justify-center gap-2">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z" clipRule="evenodd" /></svg>
                        New Invoice
                    </button>
                </div>
                
                <div className="bg-white rounded-xl shadow-md border border-slate-200/60 overflow-hidden md:overflow-visible">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y-0 md:divide-y divide-slate-200 responsive-table">
                            <thead className="bg-slate-50/70">
                                <tr>
                                    <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider cursor-pointer" onClick={() => handleSort('clientName')}>Client</th>
                                    <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider cursor-pointer" onClick={() => handleSort('status')}>Status</th>
                                    <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider cursor-pointer" onClick={() => handleSort('issueDate')}>Issue Date</th>
                                    <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider cursor-pointer" onClick={() => handleSort('dueDate')}>Due Date</th>
                                    <th scope="col" className="px-6 py-4 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider cursor-pointer" onClick={() => handleSort('total')}>Amount</th>
                                    <th scope="col" className="relative px-6 py-4"><span className="sr-only">Actions</span></th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y-0 md:divide-y divide-slate-100">
                                {filteredAndSortedInvoices.map(invoice => {
                                    const total = invoice.items.reduce((sum, item) => sum + item.quantity * item.price, 0) * (1 + invoice.taxRate / 100);
                                    return (
                                        <tr key={invoice.id} className="md:hover:bg-slate-50 transition-colors">
                                            <td className="px-6 py-5 whitespace-nowrap" data-label="Client">
                                                <div className="text-sm font-medium text-slate-900">{invoice.client.name}</div>
                                                <div className="text-sm text-slate-500">{invoice.invoiceNumber}</div>
                                            </td>
                                            <td className="px-6 py-5 whitespace-nowrap text-sm text-slate-500" data-label="Status"><StatusBadge status={invoice.status} /></td>
                                            <td className="px-6 py-5 whitespace-nowrap text-sm text-slate-500" data-label="Issue Date">{formatDate(invoice.issueDate)}</td>
                                            <td className="px-6 py-5 whitespace-nowrap text-sm text-slate-500" data-label="Due Date">{formatDate(invoice.dueDate)}</td>
                                            <td className="px-6 py-5 whitespace-nowrap text-sm text-slate-800 md:text-right font-semibold" data-label="Amount">{formatCurrency(total, invoice.currency)}</td>
                                            <td className="px-6 py-5 whitespace-nowrap text-right text-sm font-medium space-x-4 actions-cell">
                                                <button onClick={() => onEdit(invoice.id)} className="font-medium text-primary hover:text-primary-dark">Edit</button>
                                                <button
                                                    onClick={() => handleDownloadPdf(invoice)}
                                                    className="font-medium text-slate-600 hover:text-slate-900 disabled:opacity-50 disabled:cursor-wait w-12 text-center inline-flex justify-center"
                                                    disabled={!!pdfLoadingInvoiceId}
                                                >
                                                    {pdfLoadingInvoiceId === invoice.id ? (
                                                        <svg className="animate-spin h-5 w-5 text-slate-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                                        </svg>
                                                    ) : 'PDF'}
                                                </button>
                                                {invoice.status !== 'Paid' && <button onClick={() => setInvoiceToSend(invoice)} className="font-medium text-blue-600 hover:text-blue-900">Send</button>}
                                                <button onClick={() => setInvoiceToDelete(invoice)} className="font-medium text-red-600 hover:text-red-900">Delete</button>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                        {filteredAndSortedInvoices.length === 0 && (
                            <div className="text-center p-16 text-slate-500">
                                <h3 className="text-lg font-semibold">No invoices found</h3>
                                <p className="mt-1">{searchTerm ? 'Try adjusting your search.' : 'Create your first invoice to get started!'}</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
             <style>{`.dashboard-header-btn { padding: 0.5rem 1rem; border-radius: 0.5rem; background-color: white; border: 1px solid var(--color-slate-200); font-weight: 600; font-size: 0.875rem; color: var(--color-slate-600); transition: all 0.2s; box-shadow: var(--shadow-sm); } .dashboard-header-btn:hover { background-color: var(--color-slate-50); border-color: var(--color-slate-300); color: var(--color-slate-800); } .dashboard-header-btn:disabled { opacity: 0.6; cursor: not-allowed; background-color: var(--color-slate-50); }`}</style>
        </>
    );
};

export default DashboardPage;