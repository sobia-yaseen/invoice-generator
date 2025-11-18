import { InvoiceData, RecurringSettings } from '../types';

const getStorageKey = (userEmail: string) => `invoices_${userEmail}`;

export const getInvoices = (userEmail: string): InvoiceData[] => {
  try {
    const items = window.localStorage.getItem(getStorageKey(userEmail));
    return items ? JSON.parse(items) : [];
  } catch (error) {
    console.error("Failed to retrieve invoices:", error);
    return [];
  }
};

const saveAllInvoices = (userEmail: string, invoices: InvoiceData[]): void => {
    try {
        window.localStorage.setItem(getStorageKey(userEmail), JSON.stringify(invoices));
    } catch (error) {
        console.error("Failed to save all invoices:", error);
    }
};

export const saveInvoice = (userEmail: string, invoiceToSave: InvoiceData): InvoiceData[] => {
  const invoices = getInvoices(userEmail);
  const existingIndex = invoices.findIndex(inv => inv.id === invoiceToSave.id);

  if (existingIndex > -1) {
    // Update existing invoice
    invoices[existingIndex] = invoiceToSave;
  } else {
    // Add new invoice
    invoices.unshift(invoiceToSave); // Add to the beginning
  }

  saveAllInvoices(userEmail, invoices);
  return invoices;
};

export const deleteInvoice = (userEmail: string, invoiceId: string): InvoiceData[] => {
  let invoices = getInvoices(userEmail);
  invoices = invoices.filter(inv => inv.id !== invoiceId);

  saveAllInvoices(userEmail, invoices);
  return invoices;
};

export const getInvoiceById = (userEmail: string, invoiceId: string): InvoiceData | undefined => {
    const invoices = getInvoices(userEmail);
    return invoices.find(inv => inv.id === invoiceId);
}

const getNextDueDate = (currentDueDate: string, frequency: RecurringSettings['frequency']): Date => {
    const date = new Date(currentDueDate + 'T00:00:00');
    switch (frequency) {
        case 'weekly':
            date.setDate(date.getDate() + 7);
            break;
        case 'monthly':
            date.setMonth(date.getMonth() + 1);
            break;
        case 'yearly':
            date.setFullYear(date.getFullYear() + 1);
            break;
    }
    return date;
};

export const checkAndGenerateRecurringInvoices = (userEmail: string): InvoiceData[] => {
    const allInvoices = getInvoices(userEmail);
    const newInvoices: InvoiceData[] = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    allInvoices.forEach(invoice => {
        if (invoice.isTemplate && invoice.recurring?.enabled && invoice.recurring.nextDueDate) {
            const nextDueDate = new Date(invoice.recurring.nextDueDate + 'T00:00:00');
            const endDate = invoice.recurring.endDate ? new Date(invoice.recurring.endDate + 'T00:00:00') : null;

            if (nextDueDate <= today && (!endDate || nextDueDate <= endDate)) {
                // Time to generate a new invoice
                const issueDate = new Date(invoice.recurring.nextDueDate + 'T00:00:00');
                const dueDate = new Date(issueDate);
                const originalIssueDate = new Date(invoice.issueDate + 'T00:00:00');
                const originalDueDate = new Date(invoice.dueDate + 'T00:00:00');
                const duration = originalDueDate.getTime() - originalIssueDate.getTime();
                dueDate.setTime(dueDate.getTime() + duration);

                const newInstance: InvoiceData = {
                    ...invoice,
                    id: new Date().getTime().toString(),
                    invoiceNumber: `INV-${String(Math.floor(Math.random() * 9000) + 1000)}`,
                    issueDate: issueDate.toISOString().split('T')[0],
                    dueDate: dueDate.toISOString().split('T')[0],
                    status: 'Draft',
                    isTemplate: false,
                    parentId: invoice.id,
                    recurring: undefined, // Instances are not recurring themselves
                };
                newInvoices.push(newInstance);

                // Update the template for the next run
                const nextRunDate = getNextDueDate(invoice.recurring.nextDueDate, invoice.recurring.frequency);
                invoice.recurring.nextDueDate = nextRunDate.toISOString().split('T')[0];

                if (endDate && nextRunDate > endDate) {
                    invoice.recurring.enabled = false; // Stop recurrence
                }
            }
        }
    });

    if (newInvoices.length > 0) {
        const updatedInvoices = [...newInvoices, ...allInvoices];
        saveAllInvoices(userEmail, updatedInvoices);
        return updatedInvoices;
    }

    return allInvoices;
};