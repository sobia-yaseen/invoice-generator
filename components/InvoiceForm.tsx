import React, { useState, useEffect } from 'react';
import { type InvoiceData, type LineItem, type ClientRecord } from '../types';
import DatePicker from './DatePicker';
import { GoogleGenAI, Type } from '@google/genai';

interface InvoiceFormProps {
  invoiceData: InvoiceData;
  setInvoiceData: React.Dispatch<React.SetStateAction<InvoiceData>>;
  brandColor: string;
  clients: ClientRecord[];
}

const formatCurrency = (amount: number, currency: string) => {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(amount);
};

const baseInputClasses = "block w-full px-3 py-2 bg-white border border-slate-300 rounded-lg shadow-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary sm:text-sm transition";

const InputField: React.FC<{label: string, value: string | number, onChange: (e: React.ChangeEvent<HTMLInputElement>) => void, type?: string, placeholder?: string, name?: string}> = ({ label, value, onChange, type = 'text', placeholder, name }) => (
    <div>
        <label className="block text-sm font-medium text-slate-600 mb-1.5">{label}</label>
        <input type={type} name={name} value={value} onChange={onChange} placeholder={placeholder} className={baseInputClasses} />
    </div>
);

const InvoiceForm: React.FC<InvoiceFormProps> = ({ invoiceData, setInvoiceData, brandColor, clients }) => {
  const [errors, setErrors] = useState<Record<string, { quantity?: string; price?: string }>>({});
  const [aiPrompt, setAiPrompt] = useState('');
  const [isGeneratingItems, setIsGeneratingItems] = useState(false);

  const handleInvoiceInfoChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setInvoiceData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };
  
  const handleClientChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setInvoiceData(prev => ({ ...prev, client: { ...prev.client, [name]: value } }));
  };

  const handleClientSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const clientId = e.target.value;
    if (clientId) {
      const selectedClient = clients.find(c => c.id === clientId);
      if (selectedClient) {
        setInvoiceData(prev => ({
          ...prev,
          client: {
            name: selectedClient.name,
            email: selectedClient.email,
            address: selectedClient.address,
          },
        }));
      }
    } else {
      setInvoiceData(prev => ({
        ...prev,
        client: { name: '', email: '', address: '' },
      }));
    }
  };


  const handleInvoiceTypeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newType = e.target.value as 'fixed' | 'hourly';
    setInvoiceData(prev => ({
      ...prev,
      invoiceType: newType,
    }));
  };

  const handleRecurringChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    
    setInvoiceData(prev => {
        const isEnabling = name === 'enabled' && (e.target as HTMLInputElement).checked;
        const isDisabling = name === 'enabled' && !(e.target as HTMLInputElement).checked;

        const newRecurringSettings = {
            ...prev.recurring,
            [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value,
        };
        
        // If enabling for the first time, set the nextDueDate to the current dueDate
        if (isEnabling && !prev.recurring?.nextDueDate) {
            newRecurringSettings.nextDueDate = prev.dueDate;
        }

        return {
            ...prev,
            isTemplate: newRecurringSettings.enabled,
            recurring: newRecurringSettings,
        };
    });
  };

  const handleItemChange = (id: string, field: keyof Omit<LineItem, 'id'>, value: string) => {
    if (field === 'quantity' || field === 'price') {
      const numValue = Number(value);
      if (value.trim() !== '' && (isNaN(numValue) || numValue <= 0)) {
        setErrors(prev => ({
          ...prev,
          [id]: { ...prev[id], [field]: 'Must be > 0' },
        }));
      } else {
        setErrors(prev => {
          const newIdErrors = { ...prev[id] };
          delete newIdErrors[field];
          if (Object.keys(newIdErrors).length === 0) {
            const { [id]: _, ...rest } = prev;
            return rest;
          }
          return { ...prev, [id]: newIdErrors };
        });
      }
    }

    setInvoiceData(prev => ({
      ...prev,
      items: prev.items.map(item => {
        if (item.id === id) {
          if (field === 'description') {
            return { ...item, description: value };
          }
          const numValue = Number(value);
          return { ...item, [field]: isNaN(numValue) ? 0 : numValue };
        }
        return item;
      }),
    }));
  };

  const handleAddItem = () => {
    const newItem: LineItem = {
      id: new Date().getTime().toString(),
      description: '',
      quantity: 1,
      price: 0,
    };
    setInvoiceData(prev => ({ ...prev, items: [...prev.items, newItem] }));
  };

  const handleRemoveItem = (id: string) => {
    if (window.confirm('Are you sure you want to remove this item?')) {
        setInvoiceData(prev => ({
          ...prev,
          items: prev.items.filter(item => item.id !== id),
        }));
        setErrors(prev => {
            const { [id]: _, ...rest } = prev;
            return rest;
        });
    }
  };
  
  const handleGenerateItems = async () => {
    if (!aiPrompt.trim() || isGeneratingItems) return;
    setIsGeneratingItems(true);
    
    try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
        const lineItemSchema = {
            type: Type.OBJECT,
            properties: {
                description: { type: Type.STRING },
                quantity: { type: Type.NUMBER },
                price: { type: Type.NUMBER },
            },
            required: ['description', 'quantity', 'price'],
        };

        const fullPrompt = `Parse the following user input to extract line items for an invoice. For hourly work, the quantity should be the number of hours. For fixed-price work, the quantity should be 1. Return a JSON array of items that match the schema. User input: "${aiPrompt}"`;
        
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: fullPrompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.ARRAY,
                    items: lineItemSchema
                },
            },
        });
        
        const jsonStr = response.text.trim();
        const generatedItems = JSON.parse(jsonStr) as Omit<LineItem, 'id'>[];

        if (Array.isArray(generatedItems)) {
            const newItemsWithIds = generatedItems.map(item => ({
                ...item,
                id: new Date().getTime().toString() + Math.random(),
            }));

            setInvoiceData(prev => ({
                ...prev,
                items: [...prev.items, ...newItemsWithIds],
            }));
            setAiPrompt('');
        }
    } catch (error) {
        console.error("Error generating line items:", error);
        alert("Sorry, I couldn't generate the line items. Please check the format of your request or try again.");
    } finally {
        setIsGeneratingItems(false);
    }
  };

  const handleNotesChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInvoiceData(prev => ({...prev, notes: e.target.value}));
  };

  const isHourly = invoiceData.invoiceType === 'hourly';
  const qtyLabel = isHourly ? 'Hours' : 'Qty';
  const priceLabel = isHourly ? 'Rate' : 'Price';
  
  const subtotal = invoiceData.items.reduce((acc, item) => acc + item.quantity * item.price, 0);
  const taxAmount = subtotal * (invoiceData.taxRate / 100);
  const total = subtotal + taxAmount;
  
  const recurringSettings = invoiceData.recurring || { enabled: false, frequency: 'monthly', nextDueDate: '', endDate: null };

  return (
    <div className="space-y-8">
      <fieldset className="space-y-6">
        <legend className="text-xl font-semibold text-slate-800">Invoice Details</legend>
        <div>
          <label className="block text-sm font-medium text-slate-600 mb-2">Invoice Type</label>
          <div className="flex items-center gap-6">
              <label className="flex items-center cursor-pointer">
                  <input type="radio" name="invoiceType" value="fixed" checked={!isHourly} onChange={handleInvoiceTypeChange} className="h-4 w-4 border-slate-300 focus:ring-primary" style={{accentColor: brandColor}}/>
                  <span className="ml-2 text-sm text-slate-800">Fixed Rate</span>
              </label>
              <label className="flex items-center cursor-pointer">
                  <input type="radio" name="invoiceType" value="hourly" checked={isHourly} onChange={handleInvoiceTypeChange} className="h-4 w-4 border-slate-300 focus:ring-primary" style={{accentColor: brandColor}}/>
                  <span className="ml-2 text-sm text-slate-800">Hourly</span>
              </label>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-2">
          <InputField label="Invoice Number" name="invoiceNumber" value={invoiceData.invoiceNumber} onChange={handleInvoiceInfoChange} />
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1.5">Status</label>
            <select
                name="status"
                value={invoiceData.status}
                onChange={handleInvoiceInfoChange}
                className={baseInputClasses}
            >
                <option value="Draft">Draft</option>
                <option value="Sent">Sent</option>
                <option value="Paid">Paid</option>
            </select>
          </div>
          <DatePicker 
            label="Issue Date"
            value={invoiceData.issueDate}
            onChange={(date) => setInvoiceData(prev => ({...prev, issueDate: date}))}
            brandColor={brandColor}
          />
          <DatePicker 
            label="Due Date"
            value={invoiceData.dueDate}
            onChange={(date) => setInvoiceData(prev => ({...prev, dueDate: date}))}
            brandColor={brandColor}
          />
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-slate-600 mb-1.5">Currency</label>
            <select
                name="currency"
                value={invoiceData.currency}
                onChange={handleInvoiceInfoChange}
                className={baseInputClasses}
            >
                <option value="USD">USD - US Dollar</option>
                <option value="EUR">EUR - Euro</option>
                <option value="GBP">GBP - British Pound</option>
                <option value="JPY">JPY - Japanese Yen</option>
                <option value="CAD">CAD - Canadian Dollar</option>
                <option value="AUD">AUD - Australian Dollar</option>
            </select>
          </div>
        </div>
      </fieldset>

      <fieldset className="space-y-6 border-t border-slate-200 pt-8">
        <legend className="text-lg font-semibold text-slate-800">Recurring Invoice</legend>
        <div className="flex items-start gap-4 p-4 rounded-lg bg-slate-50 border border-slate-200/80">
            <input 
                type="checkbox" 
                id="recurring-enabled"
                name="enabled" 
                checked={recurringSettings.enabled}
                onChange={handleRecurringChange}
                className="mt-1 h-5 w-5 rounded border-slate-300 focus:ring-primary"
                style={{accentColor: brandColor}}
            />
            <div>
                <label htmlFor="recurring-enabled" className="font-medium text-slate-800 cursor-pointer">
                  Enable recurring invoice
                </label>
                <p className="text-xs text-slate-500 mt-1">
                    This will become a template. New invoices will be auto-generated as drafts based on the schedule.
                </p>
            </div>
        </div>
        {recurringSettings.enabled && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-6 pl-4 border-l-2" style={{borderColor: brandColor}}>
              <div>
                  <label className="block text-sm font-medium text-slate-600 mb-1.5">Frequency</label>
                  <select name="frequency" value={recurringSettings.frequency} onChange={handleRecurringChange} className={baseInputClasses}>
                      <option value="weekly">Weekly</option>
                      <option value="monthly">Monthly</option>
                      <option value="yearly">Yearly</option>
                  </select>
              </div>
              <DatePicker
                label="End Date (Optional)"
                value={recurringSettings.endDate || ''}
                onChange={(date) => handleRecurringChange({ target: { name: 'endDate', value: date, type: 'date' } } as any)}
                brandColor={brandColor}
                isOptional
              />
            </div>
        )}
      </fieldset>

      <fieldset className="space-y-6 border-t border-slate-200 pt-8">
        <legend className="text-lg font-semibold text-slate-800">Client Information</legend>
        <div className="grid grid-cols-1 gap-y-6">
            <div>
                <label className="block text-sm font-medium text-slate-600 mb-1.5">Select Existing Client</label>
                <select onChange={handleClientSelect} className={baseInputClasses}>
                    <option value="">-- Or enter new client details below --</option>
                    {clients.map(client => (
                        <option key={client.id} value={client.id}>{client.name} ({client.email})</option>
                    ))}
                </select>
            </div>
            <InputField label="Client Name" name="name" value={invoiceData.client.name} onChange={handleClientChange} />
            <InputField label="Client Address" name="address" value={invoiceData.client.address} onChange={handleClientChange} />
            <InputField label="Client Email" name="email" type="email" value={invoiceData.client.email} onChange={handleClientChange} />
        </div>
      </fieldset>

      <fieldset className="border-t border-slate-200 pt-8">
        <div className="flex justify-between items-center mb-4">
            <legend className="text-lg font-semibold text-slate-800">Line Items</legend>
        </div>
        
        <div className="space-y-4">
            <div className="p-4 rounded-xl border border-dashed border-slate-300 bg-slate-50/70 space-y-3">
                <label htmlFor="ai-prompt" className="flex items-center gap-2 text-sm font-medium text-slate-600">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-primary" viewBox="0 0 20 20" fill="currentColor">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                    Add with AI
                </label>
                <textarea 
                    id="ai-prompt"
                    rows={2}
                    value={aiPrompt}
                    onChange={(e) => setAiPrompt(e.target.value)}
                    placeholder="e.g., 10 hours of consulting at $150/hr and a fixed project for $2000"
                    className={`${baseInputClasses} resize-none`}
                    disabled={isGeneratingItems}
                />
                <button 
                    type="button" 
                    onClick={handleGenerateItems} 
                    disabled={!aiPrompt.trim() || isGeneratingItems}
                    className="w-full text-white font-semibold py-2.5 px-4 rounded-lg shadow-sm transition flex items-center justify-center gap-2 bg-primary hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {isGeneratingItems ? (
                        <>
                           <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            Generating...
                        </>
                    ) : 'Generate Items'}
                </button>
            </div>

            {invoiceData.items.length > 0 && <div className="flex items-center gap-3 text-xs text-slate-400">
                <div className="flex-grow h-px bg-slate-200"></div>
                OR ADD MANUALLY
                <div className="flex-grow h-px bg-slate-200"></div>
            </div>}
            
            {invoiceData.items.map(item => (
                <div key={item.id} className="relative p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-4">
                <button onClick={() => handleRemoveItem(item.id)} className="absolute top-2 right-2 text-slate-400 hover:text-red-600 p-1 rounded-full transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" /></svg>
                </button>
                <div>
                    <label className="text-sm font-medium text-slate-600 mb-1.5 block">Description</label>
                    <input type="text" placeholder="Item description" value={item.description} onChange={(e) => handleItemChange(item.id, 'description', e.target.value)} className={baseInputClasses} />
                </div>
                <div className="flex flex-col sm:flex-row sm:items-end gap-3 sm:gap-4">
                    <div className="flex-1">
                        <label className="text-sm font-medium text-slate-600 mb-1.5 block">{qtyLabel}</label>
                        <input type="number" placeholder={qtyLabel} value={item.quantity} onChange={(e) => handleItemChange(item.id, 'quantity', e.target.value)} className={baseInputClasses}/>
                        {errors[item.id]?.quantity && <p className="text-red-500 text-xs mt-1.5">{errors[item.id].quantity}</p>}
                    </div>
                    <div className="flex-1">
                        <label className="text-sm font-medium text-slate-600 mb-1.5 block">{priceLabel}</label>
                        <input type="number" placeholder={priceLabel} value={item.price} onChange={(e) => handleItemChange(item.id, 'price', e.target.value)} className={baseInputClasses} />
                        {errors[item.id]?.price && <p className="text-red-500 text-xs mt-1.5">{errors[item.id].price}</p>}
                    </div>
                    <div className="sm:w-32 text-left sm:text-right">
                        <label className="text-sm font-medium text-slate-600 mb-1.5 block">Total</label>
                        <p className="text-slate-800 font-medium h-10 flex items-center sm:justify-end">{formatCurrency(item.quantity * item.price, invoiceData.currency)}</p>
                    </div>
                </div>
                </div>
            ))}
            <button onClick={handleAddItem} style={{backgroundColor: brandColor}} className="w-full text-white font-semibold py-2.5 px-4 rounded-lg shadow-sm hover:opacity-90 transition flex items-center justify-center gap-2">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z" clipRule="evenodd" /></svg>
                Add Line Item
            </button>
        </div>
      </fieldset>
      
      <fieldset className="grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-6 border-t border-slate-200 pt-8">
        <div className="sm:col-span-3">
            <InputField label="Tax Rate (%)" name="taxRate" type="number" value={invoiceData.taxRate} onChange={(e) => setInvoiceData(prev => ({...prev, taxRate: Number(e.target.value)}))} />
        </div>
        <div className="sm:col-span-3 sm:col-start-1">
            <label className="block text-sm font-medium text-slate-600 mb-1.5">Notes</label>
            <textarea value={invoiceData.notes} onChange={handleNotesChange} rows={3} className={`${baseInputClasses} resize-none`}></textarea>
        </div>
        <div className="sm:col-span-3 bg-slate-50 p-4 rounded-lg space-y-2 border border-slate-200/80">
            <div className="flex justify-between text-sm">
                <span className="text-slate-500">Subtotal</span>
                <span className="font-medium text-slate-800">{formatCurrency(subtotal, invoiceData.currency)}</span>
            </div>
            <div className="flex justify-between text-sm">
                <span className="text-slate-500">Tax ({invoiceData.taxRate}%)</span>
                <span className="font-medium text-slate-800">{formatCurrency(taxAmount, invoiceData.currency)}</span>
            </div>
            <div className="flex justify-between font-semibold text-base pt-2 mt-2 border-t border-slate-200">
                <span style={{color: brandColor}}>Total Due</span>
                <span style={{color: brandColor}}>{formatCurrency(total, invoiceData.currency)}</span>
            </div>
        </div>
      </fieldset>

    </div>
  );
};

export default InvoiceForm;