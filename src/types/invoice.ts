import type { InquiryStatus } from './inquiry';

export type InvoiceStatus = 'DRAFT' | 'SENT' | 'PARTIAL' | 'PAID' | 'OVERDUE' | 'CANCELLED';

export interface InvoiceLineItem {
  description: string;
  quantity: number;
  unitPrice: number;
  amount: number;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  inquiryId: string | null;
  propertyId: string | null;
  clientName: string;
  clientPhone: string;
  clientEmail: string | null;
  clientAddress: string | null;
  projectTitle: string;
  unitCode: string | null;
  issueDate: string;
  dueDate: string;
  items: InvoiceLineItem[];
  subtotalBdt: number;
  discountBdt: number;
  taxPercent: number;
  taxAmountBdt: number;
  totalBdt: number;
  paidBdt: number;
  status: InvoiceStatus;
  paymentMethod: string | null;
  paymentRef: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
  property?: {
    id: string;
    title: string;
    slug: string;
  } | null;
  inquiry?: {
    id: string;
    name: string;
    phone: string;
    status: InquiryStatus;
  } | null;
}

export interface InvoiceSummary {
  totalInvoices: number;
  totalBilledBdt: number;
  totalCollectedBdt: number;
  totalPendingBdt: number;
  paidCount: number;
  overdueCount: number;
}

export interface InvoiceListResponse {
  items: Invoice[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
  summary: InvoiceSummary;
}

export interface CreateInvoiceLineItemPayload {
  description: string;
  quantity: number;
  unitPrice: number;
}

export interface CreateInvoicePayload {
  invoiceNumber?: string;
  inquiryId?: string;
  propertyId?: string;
  clientName: string;
  clientPhone: string;
  clientEmail?: string;
  clientAddress?: string;
  projectTitle: string;
  unitCode?: string;
  issueDate?: string;
  dueDate: string;
  items: CreateInvoiceLineItemPayload[];
  discountBdt?: number;
  taxPercent?: number;
  paidBdt?: number;
  status?: InvoiceStatus;
  paymentMethod?: string;
  paymentRef?: string;
  notes?: string;
  markUnitSold?: boolean;
}

export type UpdateInvoicePayload = Partial<CreateInvoicePayload>;

export interface RecordPaymentPayload {
  amountBdt: number;
  paymentMethod: string;
  paymentRef?: string;
  notes?: string;
  markUnitSold?: boolean;
}
