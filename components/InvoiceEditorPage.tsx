import React, { useState, useEffect } from 'react';
import InvoiceForm from './InvoiceForm';
import BrandingForm from './BrandingForm';
import { type InvoiceData, type Branding, type ClientRecord } from '../types';
import PreviewModal from './PreviewModal';

interface InvoiceEditorPageProps {
  initialInvoiceData: InvoiceData;
  branding: Branding;
  setBranding: React.Dispatch<React.SetStateAction<Branding>>;
  clients: ClientRecord[];
  onSave: (invoiceData: InvoiceData) => void;
  onAutoSave: (invoiceData: InvoiceData) => void;
  onExit: () => void;
}

type SaveStatus = 'idle' | 'dirty' | 'saving' | 'saved';

const SaveStatusIndicator: React.FC<{ status: SaveStatus }> = ({ status }) => {
  switch (status) {
    case 'saving':
      return (
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <svg className="animate-spin h-4 w-4 text-slate-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          Saving...
        </div>
      );
    case 'saved':
      return (
        <div className="flex items-center gap-2 text-sm text-green-600">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
          </svg>
          Saved
        </div>
      );
    case 'dirty':
       return <div className="text-sm text-slate-500">Unsaved changes</div>;
    default:
      return <div className="h-5"/>; // Placeholder for alignment
  }
};


const InvoiceEditorPage: React.FC<InvoiceEditorPageProps> = ({ initialInvoiceData, branding, setBranding, clients, onSave, onAutoSave, onExit }) => {
  const [invoiceData, setInvoiceData] = useState<InvoiceData>(initialInvoiceData);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle');
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  // Effect to handle the auto-save logic with debouncing
  useEffect(() => {
    // Skip the very first load
    if (isInitialLoad) {
      setIsInitialLoad(false);
      return;
    }

    setSaveStatus('dirty'); // Mark changes as "dirty" as soon as they happen

    const handler = setTimeout(() => {
      setSaveStatus('saving');
      onAutoSave(invoiceData);

      // Transition to 'saved' state after a brief moment
      setTimeout(() => {
        setSaveStatus('saved');
        // Reset back to 'idle' after 2 seconds to clean up the UI
        setTimeout(() => setSaveStatus('idle'), 2000);
      }, 500);
    }, 5000); // 5-second debounce delay

    // Cleanup function: if the user types again, clear the previous timer
    return () => {
      clearTimeout(handler);
    };
  }, [invoiceData, onAutoSave]);

  // Effect to reset the state when a different invoice is selected for editing
  useEffect(() => {
    setInvoiceData(initialInvoiceData);
    setSaveStatus('idle');
    setIsInitialLoad(true);
  }, [initialInvoiceData]);
  
  const handleSaveAndExit = () => {
    onSave(invoiceData);
  }

  return (
    <>
      <PreviewModal
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
        invoiceData={invoiceData}
        branding={branding}
      />
      <div className="max-w-screen-xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-col sm:flex-row justify-end sm:items-center gap-4">
          <div className="flex items-center gap-4 w-full sm:w-auto justify-end flex-wrap">
            <SaveStatusIndicator status={saveStatus} />
            <button
                onClick={() => setIsPreviewOpen(true)}
                className="inline-flex items-center justify-center px-4 py-2 border border-slate-300 bg-white text-sm font-semibold rounded-lg shadow-sm text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-all duration-200"
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 text-slate-500" viewBox="0 0 20 20" fill="currentColor">
                    <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                    <path fillRule="evenodd" d="M.458 10C3.732 4.943 9.522 4.5 10 4.5s6.268.443 9.542 5.5c0 .022 0 .045-.002.068C19.998 10.045 19.998 10.022 20 10c-3.732 5.057-9.522 5.5-10 5.5s-6.268-.443-9.542-5.5c0-.022 0-.045.002-.068C.002 9.955.002 9.978.000 10c.022-.022.045-.045.068-.068C.045 9.978.022 9.955.000 10a13.29 13.29 0 010-.136A13.3 13.3 0 01.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
                </svg>
                Preview
            </button>
            <button
                onClick={handleSaveAndExit}
                style={{ backgroundColor: branding.color }}
                className="inline-flex items-center justify-center px-5 py-2.5 border border-transparent text-sm font-semibold rounded-lg shadow-sm text-white hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-all duration-200"
              >
                Save & Exit
            </button>
          </div>
        </div>
        <div className="space-y-12">
          <div className="bg-white p-6 sm:p-8 rounded-2xl shadow-lg border border-slate-200/60">
            <BrandingForm branding={branding} setBranding={setBranding} />
            <hr className="my-8 border-slate-200" />
            <InvoiceForm
                invoiceData={invoiceData}
                setInvoiceData={setInvoiceData}
                brandColor={branding.color}
                clients={clients}
            />
          </div>
        </div>
      </div>
    </>
  );
};

export default InvoiceEditorPage;