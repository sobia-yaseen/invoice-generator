import React from 'react';
import { type InvoiceData } from '../types';

interface TemplateManagementPageProps {
  invoices: InvoiceData[];
  onEditTemplate: (id: string) => void;
  onDeleteTemplate: (id: string) => void;
}

const formatDate = (dateString: string) => {
    if (!dateString) return 'N/A';
    const date = new Date(`${dateString}T00:00:00`);
    const options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Intl.DateTimeFormat('en-US', options).format(date);
};

const TemplateManagementPage: React.FC<TemplateManagementPageProps> = ({ invoices, onEditTemplate, onDeleteTemplate }) => {
  return (
    <div className="max-w-screen-xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-slate-800">Recurring Invoice Templates</h1>
        <p className="text-slate-500 mt-1">Manage your templates for auto-generating invoices.</p>
      </header>
      <div className="bg-white rounded-xl shadow-sm border border-slate-200/50 overflow-hidden md:overflow-visible">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y-0 md:divide-y divide-slate-200 responsive-table">
            <thead className="bg-slate-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Client</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Frequency</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Next Due Date</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">End Date</th>
                <th scope="col" className="relative px-6 py-3"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y-0 md:divide-y divide-slate-200">
              {invoices.map(invoice => (
                <tr key={invoice.id} className="md:hover:bg-slate-50 transition-colors">
                  <td data-label="Client" className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">{invoice.client.name}</td>
                  <td data-label="Frequency" className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 capitalize">{invoice.recurring?.frequency}</td>
                  <td data-label="Next Due" className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{formatDate(invoice.recurring?.nextDueDate || '')}</td>
                  <td data-label="End Date" className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{invoice.recurring?.endDate ? formatDate(invoice.recurring.endDate) : 'Never'}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2 actions-cell">
                    <button onClick={() => onEditTemplate(invoice.id)} className="text-indigo-600 hover:text-indigo-900 p-1">Edit</button>
                    <button onClick={() => onDeleteTemplate(invoice.id)} className="text-red-600 hover:text-red-900 p-1">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {invoices.length === 0 && (
            <div className="text-center p-12 text-slate-500">
                <h3 className="text-lg font-semibold">No recurring templates found</h3>
                <p className="mt-1">You can create a template by enabling the "recurring" option in the invoice editor.</p>
            </div>
           )}
        </div>
      </div>
    </div>
  );
};

export default TemplateManagementPage;