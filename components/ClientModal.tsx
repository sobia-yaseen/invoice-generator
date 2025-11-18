import React, { useState, useEffect } from 'react';
import { ClientRecord } from '../types';

interface ClientModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (client: ClientRecord) => void;
  clientToEdit?: ClientRecord;
}

const ClientModal: React.FC<ClientModalProps> = ({ isOpen, onClose, onSave, clientToEdit }) => {
  const [client, setClient] = useState<Omit<ClientRecord, 'id'>>({ name: '', email: '', address: '' });
  const [errors, setErrors] = useState({ email: '' });

  useEffect(() => {
    if (clientToEdit) {
      setClient(clientToEdit);
    } else {
      setClient({ name: '', email: '', address: '' });
    }
    setErrors({ email: '' });
  }, [clientToEdit, isOpen]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setClient(prev => ({ ...prev, [name]: value }));
  };
  
  const validate = () => {
    let isValid = true;
    const newErrors = { email: '' };
    if (!/^\S+@\S+\.\S+$/.test(client.email)) {
        newErrors.email = 'Please enter a valid email address.';
        isValid = false;
    }
    setErrors(newErrors);
    return isValid;
  }

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    
    onSave({
      id: clientToEdit?.id || new Date().getTime().toString(),
      ...client,
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4" aria-labelledby="modal-title" role="dialog" aria-modal="true">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg transform transition-all duration-300 scale-95 opacity-0 animate-fade-in-scale">
        <form onSubmit={handleSave}>
          <header className="flex items-center justify-between p-5 border-b border-slate-200">
            <h2 id="modal-title" className="text-lg font-semibold text-slate-800">
              {clientToEdit ? 'Edit Client' : 'Add New Client'}
            </h2>
            <button type="button" onClick={onClose} className="p-1 rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
          </header>
          <main className="p-6 space-y-4">
            <div>
              <label htmlFor="client-name" className="block text-sm font-medium text-slate-600 mb-1">Name</label>
              <input
                id="client-name"
                name="name"
                type="text"
                value={client.name}
                onChange={handleChange}
                className="block w-full px-3 py-2 bg-white border border-slate-300 rounded-lg shadow-sm sm:text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary"
                required
              />
            </div>
            <div>
              <label htmlFor="client-email" className="block text-sm font-medium text-slate-600 mb-1">Email</label>
              <input
                id="client-email"
                name="email"
                type="email"
                value={client.email}
                onChange={handleChange}
                className={`block w-full px-3 py-2 bg-white border rounded-lg shadow-sm sm:text-sm focus:outline-none focus:ring-2 ${errors.email ? 'border-red-500 focus:ring-red-500/40' : 'border-slate-300 focus:ring-primary/40 focus:border-primary'}`}
                required
              />
              {errors.email && <p className="text-xs text-red-600 mt-1">{errors.email}</p>}
            </div>
            <div>
              <label htmlFor="client-address" className="block text-sm font-medium text-slate-600 mb-1">Address</label>
              <textarea
                id="client-address"
                name="address"
                rows={3}
                value={client.address}
                onChange={handleChange}
                className="block w-full px-3 py-2 bg-white border border-slate-300 rounded-lg shadow-sm sm:text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary resize-none"
                required
              />
            </div>
          </main>
          <footer className="flex justify-end items-center gap-3 p-4 bg-slate-50 rounded-b-2xl border-t border-slate-200">
            <button type="button" onClick={onClose} className="px-4 py-2 border border-slate-300 bg-white text-sm font-semibold rounded-lg shadow-sm text-slate-700 hover:bg-slate-50 transition">
              Cancel
            </button>
            <button type="submit" className="px-4 py-2 border border-transparent text-sm font-semibold rounded-lg shadow-sm text-white bg-primary hover:bg-primary-dark transition">
              Save Client
            </button>
          </footer>
        </form>
      </div>
      <style>{`
          @keyframes fadeInScale { from { opacity: 0; transform: scale(.95); } to { opacity: 1; transform: scale(1); } }
          .animate-fade-in-scale { animation: fadeInScale 0.2s ease-out forwards; }
      `}</style>
    </div>
  );
};

export default ClientModal;