import React, { useState, useEffect } from 'react';
import { useLocalStorage } from './hooks/useLocalStorage';
import { type InvoiceData, type Branding, type LineItem, type ClientRecord } from './types';
import LoginPage from './components/LoginPage';
import SignupPage from './components/SignupPage';
import DashboardPage from './components/DashboardPage';
import InvoiceEditorPage from './components/InvoiceEditorPage';
import AnalyticsPage from './components/AnalyticsPage';
import TemplateManagementPage from './components/TemplateManagementPage';
import ClientsPage from './components/ClientsPage';
import ClientDetailPage from './components/ClientDetailPage';
import TermsPage from './components/TermsPage';
import PrivacyPolicyPage from './components/PrivacyPolicyPage';
import AboutUsPage from './components/AboutUsPage';
import Header from './components/Header';
import Footer from './components/Footer';
import * as invoiceService from './services/invoiceService';
import * as clientService from './services/clientService';

const defaultBranding: Branding = {
  logo: null,
  color: '#4f46e5',
  companyName: 'Your Company LLC',
  companyAddress: '123 Innovation Drive\nTech City, TX 75001',
  companyEmail: 'contact@yourcompany.com',
  companyPhone: '(555) 123-4567',
  website: 'https://your-website.com',
  linkedin: 'https://linkedin.com/in/yourprofile',
  twitter: 'https://twitter.com/yourhandle',
  template: 'modern',
};

const defaultInvoices: Omit<InvoiceData, 'id'>[] = [
    {
        client: { name: 'Innovate Corp', address: '456 Future Way, Silicon Valley, CA 94043', email: 'billing@innovate.com' },
        items: [{ id: '1', description: 'Q3 Web Development Services', quantity: 60, price: 150 }],
        taxRate: 8.25,
        invoiceNumber: 'INV-2024-001',
        issueDate: '2024-07-15',
        dueDate: '2024-08-14',
        invoiceType: 'hourly',
        notes: 'Thank you for your business. We look forward to our continued partnership.',
        currency: 'USD',
        status: 'Paid',
    },
    {
        client: { name: 'Data Insights Inc.', address: '789 Analytics Ave, Boston, MA 02110', email: 'accounts@datainsights.com' },
        items: [
            { id: '1', description: 'Data Pipeline Architecture', quantity: 1, price: 8000 },
            { id: '2', description: 'Monthly Retainer - July', quantity: 1, price: 2500 }
        ],
        taxRate: 6.25,
        invoiceNumber: 'INV-2024-002',
        issueDate: '2024-07-20',
        dueDate: '2024-08-19',
        invoiceType: 'fixed',
        notes: 'All work completed as per SOW #DI-452.',
        currency: 'USD',
        status: 'Sent',
    },
    {
        client: { name: 'Creative Solutions', address: '321 Design St, New York, NY 10001', email: 'pay@creativesolutions.co' },
        items: [{ id: '1', description: 'Brand Identity Package', quantity: 1, price: 5500 }],
        taxRate: 0,
        invoiceNumber: 'INV-2024-003',
        issueDate: '2024-08-01',
        dueDate: '2024-08-31',
        invoiceType: 'fixed',
        notes: '',
        currency: 'USD',
        status: 'Draft',
    }
];

export type Page = 'login' | 'signup' | 'dashboard' | 'editor' | 'analytics' | 'templates' | 'clients' | 'clientDetail' | 'terms' | 'privacy' | 'about';

const App: React.FC = () => {
  const [userEmail, setUserEmail] = useLocalStorage<string | null>('userEmail', null);
  const [invoices, setInvoices] = useState<InvoiceData[]>([]);
  const [clients, setClients] = useState<ClientRecord[]>([]);
  const [branding, setBranding] = useLocalStorage<Branding>('branding', defaultBranding);
  
  const [currentPage, setCurrentPage] = useState<Page>('dashboard');
  
  const [editingInvoiceId, setEditingInvoiceId] = useState<string | null>(null);
  const [viewingClientEmail, setViewingClientEmail] = useState<string | null>(null);
  
  const isLoggedIn = !!userEmail;

  useEffect(() => {
    if (!isLoggedIn) {
        const publicPages: Page[] = ['login', 'signup', 'terms', 'privacy', 'about'];
        if (!publicPages.includes(currentPage)) {
            setCurrentPage('login');
        }
    }
  }, [isLoggedIn, currentPage]);

  useEffect(() => {
    if (userEmail) {
      // Load invoices
      const storedInvoices = invoiceService.getInvoices(userEmail);
      if (storedInvoices.length === 0) {
        const initialInvoicesWithIds = defaultInvoices.map(inv => ({
            ...inv,
            id: new Date().getTime().toString() + Math.random(),
            items: inv.items.map(item => ({...item, id: new Date().getTime().toString() + Math.random()}))
        }));
        initialInvoicesWithIds.forEach(inv => invoiceService.saveInvoice(userEmail, inv));
        setInvoices(invoiceService.getInvoices(userEmail));
      } else {
        setInvoices(storedInvoices);
      }
      
      const updatedInvoices = invoiceService.checkAndGenerateRecurringInvoices(userEmail);
      if (JSON.stringify(updatedInvoices) !== JSON.stringify(storedInvoices)) {
          setInvoices(updatedInvoices);
      }
      
      // Load clients and perform one-time migration if necessary
      const storedClients = clientService.getClients(userEmail);
      const currentInvoices = invoiceService.getInvoices(userEmail); // re-fetch for migration
      if (storedClients.length === 0 && currentInvoices.length > 0) {
        const uniqueClients = new Map<string, Omit<ClientRecord, 'id'>>();
        currentInvoices.forEach(inv => {
            if (inv.client.email && !uniqueClients.has(inv.client.email)) {
                uniqueClients.set(inv.client.email, {
                    name: inv.client.name,
                    email: inv.client.email,
                    address: inv.client.address
                });
            }
        });
        const migratedClients: ClientRecord[] = Array.from(uniqueClients.values()).map(c => ({
            ...c,
            id: new Date().getTime().toString() + Math.random()
        }));
        clientService.saveAllClients(userEmail, migratedClients);
        setClients(migratedClients);
      } else {
        setClients(storedClients);
      }
    }
  }, [userEmail]);
  
  const handleLogin = (email: string) => {
    setUserEmail(email);
    setCurrentPage('dashboard');
  };
  
  const handleSignup = (email: string) => {
    setUserEmail(email);
    setCurrentPage('dashboard');
  };

  const handleLogout = () => {
    setUserEmail(null);
    setCurrentPage('login');
  };

  const handleSaveInvoice = (invoiceData: InvoiceData) => {
    if (!userEmail) return;
    const updatedInvoices = invoiceService.saveInvoice(userEmail, invoiceData);
    setInvoices(updatedInvoices);
    setCurrentPage('dashboard');
    setEditingInvoiceId(null);
  };
  
  const handleAutoSaveInvoice = (invoiceData: InvoiceData) => {
     if (!userEmail) return;
     const updatedInvoices = invoiceService.saveInvoice(userEmail, invoiceData);
     setInvoices(updatedInvoices);
  };

  const handleDeleteInvoice = (invoiceId: string) => {
    if (!userEmail) return;
    const updatedInvoices = invoiceService.deleteInvoice(userEmail, invoiceId);
    setInvoices(updatedInvoices);
  };

  const handleSaveClient = (clientData: ClientRecord) => {
    if (!userEmail) return;
    const updatedClients = clientService.saveClient(userEmail, clientData);
    setClients(updatedClients);
  };
  
  const handleDeleteClient = (clientId: string) => {
      if (!userEmail) return;
      const updatedClients = clientService.deleteClient(userEmail, clientId);
      setClients(updatedClients);
  };

  const handleAddNewInvoice = () => {
    const newInvoice: InvoiceData = {
      id: new Date().getTime().toString(),
      client: { name: '', address: '', email: '' },
      items: [],
      taxRate: 0,
      invoiceNumber: `INV-${String(Math.floor(Math.random() * 9000) + 1000)}`,
      issueDate: new Date().toISOString().split('T')[0],
      dueDate: new Date(new Date().setDate(new Date().getDate() + 14)).toISOString().split('T')[0],
      invoiceType: 'fixed',
      notes: '',
      currency: 'USD',
      status: 'Draft',
      recurring: {
        enabled: false,
        frequency: 'monthly',
        nextDueDate: '',
        endDate: null
      }
    };
    setEditingInvoiceId(newInvoice.id);
    if (userEmail) {
        const updatedInvoices = invoiceService.saveInvoice(userEmail, newInvoice);
        setInvoices(updatedInvoices);
    }
    setCurrentPage('editor');
  };
  
  const handleEditInvoice = (invoiceId: string) => {
    setEditingInvoiceId(invoiceId);
    setCurrentPage('editor');
  };
  
  const editingInvoice = invoices.find(inv => inv.id === editingInvoiceId) || null;
  const recurringTemplates = invoices.filter(inv => inv.isTemplate && inv.recurring?.enabled);

  const renderPage = () => {
    switch(currentPage) {
        case 'editor':
            if (!editingInvoice) {
                setCurrentPage('dashboard');
                return null;
            }
            return (
                <InvoiceEditorPage
                    initialInvoiceData={editingInvoice}
                    branding={branding}
                    setBranding={setBranding}
                    clients={clients}
                    onSave={handleSaveInvoice}
                    onAutoSave={handleAutoSaveInvoice}
                    onExit={() => {
                        setEditingInvoiceId(null);
                        setCurrentPage('dashboard');
                    }}
                />
            );
        case 'analytics':
            return <AnalyticsPage invoices={invoices} branding={branding} />;
        case 'templates':
            return (
                <TemplateManagementPage 
                    invoices={recurringTemplates}
                    onEditTemplate={handleEditInvoice}
                    onDeleteTemplate={handleDeleteInvoice}
                />
            );
        case 'clients':
            return <ClientsPage 
                        invoices={invoices}
                        clients={clients}
                        onSaveClient={handleSaveClient}
                        onDeleteClient={handleDeleteClient}
                        onViewClient={(email) => {
                            setViewingClientEmail(email);
                            setCurrentPage('clientDetail');
                        }} 
                    />;
        case 'clientDetail':
            if (!viewingClientEmail) {
                setCurrentPage('clients');
                return null;
            }
            return <ClientDetailPage 
                        clientEmail={viewingClientEmail} 
                        invoices={invoices} 
                        onEditInvoice={handleEditInvoice}
                    />;
        case 'terms':
            return <TermsPage />;
        case 'privacy':
            return <PrivacyPolicyPage />;
        case 'about':
            return <AboutUsPage />;
        case 'dashboard':
        default:
            return (
                <DashboardPage
                    invoices={invoices}
                    branding={branding}
                    onAddNew={handleAddNewInvoice}
                    onEdit={handleEditInvoice}
                    onDelete={handleDeleteInvoice}
                    onUpdateStatus={(id, status) => {
                        const invoice = invoices.find(i => i.id === id);
                        if (invoice) {
                            handleAutoSaveInvoice({ ...invoice, status });
                        }
                    }}
                    onViewTemplates={() => setCurrentPage('templates')}
                />
            );
    }
  };
  
  if (!isLoggedIn) {
      const renderAuthContent = () => {
          switch(currentPage) {
              case 'signup':
                  return <SignupPage onSignup={handleSignup} onSwitchToLogin={() => setCurrentPage('login')} />;
              case 'terms':
                  return <TermsPage />;
              case 'privacy':
                  return <PrivacyPolicyPage />;
              case 'about':
                  return <AboutUsPage />;
              case 'login':
              default:
                  return <LoginPage onLogin={handleLogin} onSwitchToSignup={() => setCurrentPage('signup')} />;
          }
      };

      return (
        <div className="bg-slate-50 text-slate-800 min-h-screen flex flex-col">
            <Header
                isLoggedIn={false}
                currentPage={currentPage}
                setCurrentPage={setCurrentPage}
            />
            <main className="flex-grow flex flex-col">
              {renderAuthContent()}
            </main>
            <Footer setCurrentPage={setCurrentPage} />
        </div>
      );
  }
  
  return (
    <div className="bg-slate-50 text-slate-800 min-h-screen flex flex-col">
      {/* Top Ad Banner */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md shadow-sm flex items-center justify-center h-24 border-b border-slate-200">
        <div className="text-center text-slate-400">
          <p className="font-semibold">Top Banner Ad</p>
          <p className="text-sm">(728 x 90)</p>
        </div>
      </header>

      <div className="flex flex-grow">
        {/* Left Side Ad */}
        <aside className="hidden lg:block w-48 flex-shrink-0 p-6">
          <div className="sticky top-8 bg-white rounded-lg shadow-sm border border-slate-200/60 h-[600px] flex items-center justify-center">
            <div className="text-center text-slate-400">
              <p className="font-semibold">Skyscraper Ad</p>
              <p className="text-sm">(160 x 600)</p>
            </div>
          </div>
        </aside>

        {/* Main Content Area */}
        <div className="flex-grow min-w-0 flex flex-col">
            <Header
                isLoggedIn={true}
                currentPage={currentPage}
                setCurrentPage={setCurrentPage}
                onLogout={handleLogout}
            />
            <main className="flex-grow">
              {renderPage()}
            </main>
            <Footer setCurrentPage={setCurrentPage} />
        </div>

        {/* Right Side Ad */}
        <aside className="hidden lg:block w-48 flex-shrink-0 p-6">
          <div className="sticky top-8 bg-white rounded-lg shadow-sm border border-slate-200/60 h-[600px] flex items-center justify-center">
            <div className="text-center text-slate-400">
              <p className="font-semibold">Skyscraper Ad</p>
              <p className="text-sm">(160 x 600)</p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default App;