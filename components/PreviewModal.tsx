import React from 'react';
import { InvoiceData, Branding } from '../types';
import InvoicePreview from './InvoicePreview';

interface PreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  invoiceData: InvoiceData;
  branding: Branding;
}

const PreviewModal: React.FC<PreviewModalProps> = ({ isOpen, onClose, invoiceData, branding }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 transition-opacity duration-300" aria-labelledby="modal-title" role="dialog" aria-modal="true">
      <div className="bg-slate-100 rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col transform transition-all duration-300 scale-95 opacity-0 animate-fade-in-scale">
        <header className="flex items-center justify-between p-4 border-b border-slate-200 bg-white/80 backdrop-blur-sm rounded-t-xl flex-shrink-0">
          <h2 id="modal-title" className="text-lg font-semibold text-slate-800">Invoice Preview</h2>
          <button onClick={onClose} className="p-1 rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </header>
        <main className="overflow-y-auto flex-grow">
          <div className="p-4">
            <div className="shadow-lg">
                <InvoicePreview invoiceData={invoiceData} branding={branding} />
            </div>
          </div>
        </main>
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

export default PreviewModal;
