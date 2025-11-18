import React, { useMemo } from 'react';
import { type InvoiceData } from '../types';

interface ClientDetailPageProps {
  clientEmail: string;
  invoices: InvoiceData[];
  onEditInvoice: (id: string) => void;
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

const ClientDetailPage: React.FC<ClientDetailPageProps> = ({ clientEmail, invoices, onEditInvoice }) => {
    const clientData = useMemo(() => {
        const clientInvoices = invoices.filter(inv => inv.client.email === clientEmail && !inv.isTemplate);
        if (clientInvoices.length === 0) return null;

        const clientDetails = clientInvoices[0].client;
        const currency = clientInvoices[0].currency;

        const calculateTotal = (invoice: InvoiceData) => 
            invoice.items.reduce((sum, item) => sum + item.quantity * item.price, 0) * (1 + invoice.taxRate / 100);

        const totalRevenue = clientInvoices
          .filter(i => i.status === 'Paid')
          .reduce((sum, i) => sum + calculateTotal(i), 0);
        
        const outstandingAmount = clientInvoices
            .filter(i => i.status === 'Sent')
            .reduce((sum, i) => sum + calculateTotal(i), 0);

        return {
            details: clientDetails,
            invoices: clientInvoices.sort((a, b) => new Date(b.issueDate).getTime() - new Date(a.issueDate).getTime()),
            totalRevenue: formatCurrency(totalRevenue, currency),
            outstandingAmount: formatCurrency(outstandingAmount, currency),
            currency
        };
    }, [clientEmail, invoices]);

    if (!clientData) {
        return (
            <div className="max-w-screen-xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
                <p>Client not found.</p>
            </div>
        )
    }

    const { details, invoices: clientInvoices, totalRevenue, outstandingAmount, currency } = clientData;

    return (
        <div className="max-w-screen-xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
            <header className="mb-8">
                <h1 className="text-3xl font-bold text-slate-800">{details.name}</h1>
                <p className="text-slate-500 mt-1">{details.email}</p>
                <p className="text-slate-500 mt-1 whitespace-pre-line">{details.address}</p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                <div className="bg-white p-6 rounded-2xl shadow-md border border-slate-200/60">
                    <p className="text-sm font-medium text-slate-500">Total Revenue</p>
                    <p className="text-3xl font-bold text-slate-800 mt-2">{totalRevenue}</p>
                    <p className="text-xs text-slate-400 mt-1">From all paid invoices by this client.</p>
                </div>
                <div className="bg-white p-6 rounded-2xl shadow-md border border-slate-200/60">
                    <p className="text-sm font-medium text-slate-500">Outstanding Amount</p>
                    <p className="text-3xl font-bold text-slate-800 mt-2">{outstandingAmount}</p>
                    <p className="text-xs text-slate-400 mt-1">From all sent invoices to this client.</p>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-md border border-slate-200/60 overflow-hidden md:overflow-visible">
                <h3 className="text-lg font-semibold text-slate-800 p-6">Invoice History</h3>
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y-0 md:divide-y divide-slate-200 responsive-table">
                        <thead className="bg-slate-50/70">
                            <tr>
                                <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Invoice #</th>
                                <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Issue Date</th>
                                <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Due Date</th>
                                <th scope="col" className="px-6 py-4 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">Amount</th>
                                <th scope="col" className="px-6 py-4 text-center text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                                <th scope="col" className="relative px-6 py-4"><span className="sr-only">Actions</span></th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y-0 md:divide-y divide-slate-100">
                            {clientInvoices.map(invoice => (
                                <tr key={invoice.id} className="md:hover:bg-slate-50 transition-colors">
                                    <td data-label="Invoice #" className="px-6 py-5 whitespace-nowrap text-sm font-medium text-slate-900">{invoice.invoiceNumber}</td>
                                    <td data-label="Issued" className="px-6 py-5 whitespace-nowrap text-sm text-slate-500">{formatDate(invoice.issueDate)}</td>
                                    <td data-label="Due" className="px-6 py-5 whitespace-nowrap text-sm text-slate-500">{formatDate(invoice.dueDate)}</td>
                                    <td data-label="Amount" className="px-6 py-5 whitespace-nowrap text-sm text-slate-800 md:text-right font-semibold">{formatCurrency(invoice.items.reduce((sum, item) => sum + item.quantity * item.price, 0) * (1 + invoice.taxRate / 100), currency)}</td>
                                    <td data-label="Status" className="px-6 py-5 whitespace-nowrap text-sm text-slate-500 md:text-center"><StatusBadge status={invoice.status} /></td>
                                    <td className="px-6 py-5 whitespace-nowrap text-right text-sm font-medium actions-cell">
                                        <button onClick={() => onEditInvoice(invoice.id)} className="font-medium text-primary hover:text-primary-dark">Edit</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

        </div>
    );
};

export default ClientDetailPage;
