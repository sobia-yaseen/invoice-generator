import React from 'react';

export interface LineItem {
  id: string;
  description: string;
  quantity: number; // Represents 'hours' for hourly invoices
  price: number; // Represents 'rate' for hourly invoices
}

export interface Client {
  name: string;
  address: string;
  email: string;
}

export interface ClientRecord {
  id: string;
  name: string;
  address: string;
  email: string;
}

export type InvoiceTemplate = 'modern' | 'classic' | 'minimalist' | 'creative';

export interface Branding {
  logo: string | null;
  color: string;
  companyName: string;
  companyAddress: string;
  companyEmail: string;
  companyPhone: string;
  website?: string;
  linkedin?: string;
  twitter?: string;
  template: InvoiceTemplate;
}

export interface RecurringSettings {
  enabled: boolean;
  frequency: 'weekly' | 'monthly' | 'yearly';
  nextDueDate: string;
  endDate: string | null;
}

export interface InvoiceData {
  id: string; // Unique identifier for each invoice
  client: Client;
  items: LineItem[];
  taxRate: number;
  invoiceNumber: string;
  issueDate: string;
  dueDate: string;
  invoiceType: 'fixed' | 'hourly';
  notes: string;
  currency: string;
  status: 'Draft' | 'Sent' | 'Paid';
  isTemplate?: boolean; // Is this a recurring master template?
  parentId?: string; // ID of the master template if this is an instance
  recurring?: RecurringSettings;
}
