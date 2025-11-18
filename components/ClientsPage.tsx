import React, { useState, useMemo } from 'react';
import { type InvoiceData, type ClientRecord } from '../types';
import ClientModal from './ClientModal';
import ConfirmationModal from './ConfirmationModal';

interface ClientsPageProps {
  invoices: InvoiceData[];
  clients: ClientRecord[];
  onSaveClient: (client: ClientRecord) => void;
  onDeleteClient: (clientId: string) => void;
  onViewClient: (email: string) => void;
}

const formatCurrency = (amount: number, currency: string) => {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(amount);
};

const ClientsPage: React.FC<ClientsPageProps> = ({ invoices, clients, onSaveClient, onDeleteClient, onViewClient }) => {
  const [isClientModalOpen, setIsClientModalOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<ClientRecord | null>(null);
  const [clientToDelete, setClientToDelete] = useState<ClientRecord | null>(null);

  const clientStats = useMemo(() => {
    const statsMap = new Map<string, { totalBilled: number; invoiceCount: number }>();
    
    invoices.filter(inv => !inv.isTemplate).forEach(invoice => {
        if (!invoice.client.email) return;
        
        const stats = statsMap.get(invoice.client.email) || { totalBilled: 0, invoiceCount: 0 };
        
        const total = invoice.items.reduce((sum, item) => sum + item.quantity * item.price, 0) * (1 + invoice.taxRate / 100);
        
        if (invoice.status === 'Paid') {
            stats.totalBilled += total;
        }
        stats.invoiceCount += 1;
        
        statsMap.set(invoice.client.email, stats);
    });

    return statsMap;
  }, [invoices]);
  
  const handleAddNewClient = () => {
    setEditingClient(null);
    setIsClientModalOpen(true);
  };
  
  const handleEditClient = (client: ClientRecord) => {
    setEditingClient(client);
    setIsClientModalOpen(true);
  };

  const handleSaveClient = (client: ClientRecord) => {
      onSaveClient(client);
      setIsClientModalOpen(false);
  };
  
  const handleDeleteClient = () => {
      if(clientToDelete) {
          onDeleteClient(clientToDelete.id);
          setClientToDelete(null);
      }
  };

  return (
    <>
        <ClientModal 
            isOpen={isClientModalOpen}
            onClose={() => setIsClientModalOpen(false)}
            onSave={handleSaveClient}
            clientToEdit={editingClient || undefined}
        />
        <ConfirmationModal 
            isOpen={!!clientToDelete}
            onClose={() => setClientToDelete(null)}
            onConfirm={handleDeleteClient}
            title="Delete Client"
            message={`Are you sure you want to delete ${clientToDelete?.name}? This will not affect existing invoices, but the client will be removed from your list.`}
        />
        <div className="max-w-screen-xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
            <header className="mb-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-800">Clients</h1>
                    <p className="text-slate-500 mt-1">Add, edit, and manage all your clients.</p>
                </div>
                <button onClick={handleAddNewClient} className="bg-primary text-white font-semibold py-2.5 px-5 rounded-lg shadow-sm hover:bg-primary-dark transition flex items-center justify-center gap-2">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M8 9a3 3 0 100-6 3 3 0 000 6zM8 11a6 6 0 016 6H2a6 6 0 016-6zM16 11a1 1 0 10-2 0v1h-1a1 1 0 100 2h1v1a1 1 0 102 0v-1h1a1 1 0 100-2h-1v-1z" /></svg>
                    Add New Client
                </button>
            </header>

            {clients.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {clients.map(client => {
                const stats = clientStats.get(client.email) || { totalBilled: 0, invoiceCount: 0 };
                return (
                    <div key={client.id} className="bg-white rounded-2xl shadow-md border border-slate-200/60 flex flex-col transition-all hover:shadow-lg hover:-translate-y-1">
                        <div className="p-6 flex-grow">
                            <h3 className="font-bold text-lg text-slate-800 truncate">{client.name}</h3>
                            <p className="text-sm text-slate-500 truncate">{client.email}</p>
                            <div className="mt-4 pt-4 border-t border-slate-200 flex justify-between items-center text-sm">
                                <div onClick={() => onViewClient(client.email)} className="cursor-pointer flex-1 group">
                                  <p className="text-slate-500">Total Revenue</p>
                                  <p className="font-semibold text-slate-700 group-hover:text-primary transition-colors">{formatCurrency(stats.totalBilled, invoices[0]?.currency || 'USD')}</p>
                                </div>
                                <div onClick={() => onViewClient(client.email)} className="cursor-pointer flex-1 group text-right">
                                  <p className="text-slate-500">Invoices</p>
                                  <p className="font-semibold text-slate-700 group-hover:text-primary transition-colors">{stats.invoiceCount}</p>
                                </div>
                                <button onClick={() => onViewClient(client.email)} className="ml-4 text-slate-400 hover:text-primary p-1" title="View Details">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10.293 5.293a1 1 0 011.414 0l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414-1.414L12.586 11H5a1 1 0 110-2h7.586l-2.293-2.293a1 1 0 010-1.414z" clipRule="evenodd" /></svg>
                                </button>
                            </div>
                        </div>
                        <div className="bg-slate-50/70 p-2 border-t border-slate-200 flex justify-end gap-2">
                           <button onClick={() => handleEditClient(client)} className="text-sm font-medium text-primary hover:text-primary-dark px-3 py-1 rounded-md hover:bg-primary-light transition-colors">Edit</button>
                           <button onClick={() => setClientToDelete(client)} className="text-sm font-medium text-red-600 hover:text-red-800 px-3 py-1 rounded-md hover:bg-red-100 transition-colors">Delete</button>
                        </div>
                    </div>
                );
              })}
            </div>
            ) : (
                <div className="text-center p-16 bg-white rounded-xl shadow-md border border-slate-200/60">
                    <h3 className="text-lg font-semibold text-slate-500">No clients found</h3>
                    <p className="mt-1 text-slate-500">Click "Add New Client" to get started.</p>
                </div>
            )}
        </div>
    </>
  );
};

export default ClientsPage;