import React, { useMemo } from 'react';
import { type InvoiceData, type Branding } from '../types';

interface AnalyticsPageProps {
  invoices: InvoiceData[];
  branding: Branding;
}

const formatCurrency = (amount: number, currency: string) => {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(amount);
};

const StatCard: React.FC<{ title: string; value: string | number; description: string; icon: React.ReactNode }> = ({ title, value, description, icon }) => (
    <div className="bg-white p-6 rounded-2xl shadow-md border border-slate-200/60 flex items-start gap-4">
        <div className="bg-primary-light text-primary p-3 rounded-lg">
            {icon}
        </div>
        <div>
            <p className="text-sm font-medium text-slate-500">{title}</p>
            <p className="text-3xl font-bold text-slate-800 mt-1">{value}</p>
            <p className="text-xs text-slate-400 mt-1">{description}</p>
        </div>
    </div>
);

const RevenueChart: React.FC<{ data: number[]; brandColor: string; currency: string }> = ({ data, brandColor, currency }) => {
    const maxRevenue = Math.max(...data, 1); // Avoid division by zero, use 1 as minimum
    const monthLabels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    return (
        <div className="bg-white p-6 rounded-2xl shadow-md border border-slate-200/60">
            <h3 className="font-semibold text-slate-800">Monthly Revenue (Current Year)</h3>
            <div className="mt-4">
                <div className="h-64 flex items-end justify-between gap-2 border-b border-slate-200 pb-4">
                    {data.map((revenue, index) => (
                        <div key={index} className="group relative flex-1 flex items-end justify-center" style={{ height: '100%' }}>
                            <div
                                className="absolute bottom-0 w-3/4 rounded-t-md transition-all duration-300 hover:opacity-80"
                                style={{
                                    height: `${(revenue / maxRevenue) * 100}%`,
                                    backgroundColor: brandColor
                                }}
                            ></div>
                             <div className="absolute -top-7 left-1/2 -translate-x-1/2 hidden group-hover:block bg-slate-800 text-white text-xs font-bold py-1 px-2 rounded-md whitespace-nowrap z-10">
                                {formatCurrency(revenue, currency)}
                            </div>
                        </div>
                    ))}
                </div>
                <div className="h-6 flex justify-between items-center -mx-1">
                    {monthLabels.map((label) => (
                        <div key={label} className="flex-1 text-center text-xs text-slate-500 font-medium">
                            {label}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};


const AnalyticsPage: React.FC<AnalyticsPageProps> = ({ invoices, branding }) => {
    const stats = useMemo(() => {
        const nonTemplateInvoices = invoices.filter(inv => !inv.isTemplate);
        const currency = invoices[0]?.currency || 'USD';
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const currentYear = today.getFullYear();

        const calculateTotal = (invoice: InvoiceData) => 
            invoice.items.reduce((sum, item) => sum + item.quantity * item.price, 0) * (1 + invoice.taxRate / 100);

        const totalRevenue = nonTemplateInvoices
          .filter(i => i.status === 'Paid')
          .reduce((sum, i) => sum + calculateTotal(i), 0);

        const sentInvoices = nonTemplateInvoices.filter(i => i.status === 'Sent');
        
        const outstandingAmount = sentInvoices.reduce((sum, i) => sum + calculateTotal(i), 0);

        const overdueAmount = sentInvoices
            .filter(i => new Date(i.dueDate + 'T00:00:00') < today)
            .reduce((sum, i) => sum + calculateTotal(i), 0);
            
        const draftsCount = nonTemplateInvoices.filter(i => i.status === 'Draft').length;

        const statusCounts = nonTemplateInvoices.reduce((acc, inv) => {
            acc[inv.status] = (acc[inv.status] || 0) + 1;
            return acc;
        }, {} as Record<InvoiceData['status'], number>);

        const totalInvoices = nonTemplateInvoices.length;

        const monthlyRevenue = Array(12).fill(0);
        nonTemplateInvoices
            .filter(inv => inv.status === 'Paid' && new Date(inv.issueDate + 'T00:00:00').getFullYear() === currentYear)
            .forEach(inv => {
                const month = new Date(inv.issueDate + 'T00:00:00').getMonth();
                monthlyRevenue[month] += calculateTotal(inv);
            });

        return {
            totalRevenue: formatCurrency(totalRevenue, currency),
            outstandingAmount: formatCurrency(outstandingAmount, currency),
            overdueAmount: formatCurrency(overdueAmount, currency),
            draftsCount,
            statusCounts,
            totalInvoices,
            monthlyRevenue,
            currency
        };
    }, [invoices]);

    return (
        <div className="max-w-screen-xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
            <header className="mb-8">
                <h1 className="text-3xl font-bold text-slate-800">Invoice Analytics</h1>
                <p className="text-slate-500 mt-1">An overview of your invoicing performance.</p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard 
                    title="Total Revenue" 
                    value={stats.totalRevenue} 
                    description="From all paid invoices." 
                    icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 6v2m0 8v2m0-10a10 10 0 100 20 10 10 0 000-20z" /></svg>}
                />
                <StatCard 
                    title="Outstanding Amount" 
                    value={stats.outstandingAmount} 
                    description="From all sent invoices."
                    icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" /></svg>}
                />
                <StatCard 
                    title="Overdue Amount" 
                    value={stats.overdueAmount} 
                    description="Portion of outstanding past due." 
                    icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
                />
                <StatCard 
                    title="Draft Invoices" 
                    value={stats.draftsCount} 
                    description="Invoices not yet sent."
                    icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>}
                />
            </div>

            <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-white p-6 rounded-2xl shadow-md border border-slate-200/60">
                    <h3 className="font-semibold text-slate-800">Invoice Status Breakdown</h3>
                    <div className="mt-4 space-y-3">
                       <div className="flex items-center">
                            <span className="w-28 text-sm text-slate-500">Paid</span>
                            <div className="flex-1 bg-slate-200 rounded-full h-4">
                               <div className="bg-green-500 h-4 rounded-full transition-all duration-500 ease-in-out" style={{width: `${stats.totalInvoices > 0 ? ((stats.statusCounts.Paid || 0) / stats.totalInvoices) * 100 : 0}%`}}></div>
                            </div>
                            <span className="w-12 text-right text-sm font-medium text-slate-600">{stats.statusCounts.Paid || 0}</span>
                       </div>
                       <div className="flex items-center">
                            <span className="w-28 text-sm text-slate-500">Sent</span>
                            <div className="flex-1 bg-slate-200 rounded-full h-4">
                               <div className="bg-blue-500 h-4 rounded-full transition-all duration-500 ease-in-out" style={{width: `${stats.totalInvoices > 0 ? ((stats.statusCounts.Sent || 0) / stats.totalInvoices) * 100 : 0}%`}}></div>
                            </div>
                            <span className="w-12 text-right text-sm font-medium text-slate-600">{stats.statusCounts.Sent || 0}</span>
                       </div>
                       <div className="flex items-center">
                            <span className="w-28 text-sm text-slate-500">Draft</span>
                            <div className="flex-1 bg-slate-200 rounded-full h-4">
                               <div className="bg-slate-400 h-4 rounded-full transition-all duration-500 ease-in-out" style={{width: `${stats.totalInvoices > 0 ? ((stats.statusCounts.Draft || 0) / stats.totalInvoices) * 100 : 0}%`}}></div>
                            </div>
                            <span className="w-12 text-right text-sm font-medium text-slate-600">{stats.statusCounts.Draft || 0}</span>
                       </div>
                    </div>
                </div>

                <RevenueChart data={stats.monthlyRevenue} brandColor={branding.color} currency={stats.currency} />
            </div>
        </div>
    );
};

export default AnalyticsPage;