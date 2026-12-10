import type { Invoice, InvoiceStatus } from './invoice';
import type { PropertyStatus, PropertyType, PropertyUnit } from './property';

export type InquiryStatus = 'NEW' | 'VISIT_SCHEDULED' | 'NEGOTIATION' | 'BOOKED' | 'CLOSED';
export type LeadPriority = 'HIGH' | 'MEDIUM' | 'LOW';

export interface InquiryPropertyRef {
  id: string;
  title: string;
  slug: string;
  location?: string;
}

export interface InquiryInvoiceSummary {
  id: string;
  invoiceNumber: string;
  totalBdt: number;
  paidBdt: number;
  status: InvoiceStatus;
}

export interface Inquiry {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  propertyId: string | null;
  preferredProperty: string | null;
  message: string | null;
  visitDate: string | null;
  status: InquiryStatus;
  assignedAdvisor: string | null;
  followUpDate: string | null;
  source: string;
  priority: LeadPriority;
  budgetBdt: number | null;
  unitInterest: string | null;
  adminNotes: string | null;
  createdAt: string;
  updatedAt: string;
  property?: InquiryPropertyRef | null;
  invoices?: InquiryInvoiceSummary[];
}

export interface InquiryDetail extends Omit<Inquiry, 'invoices'> {
  invoices: Invoice[];
  allocatedUnit?: PropertyUnit | null;
}

export interface InquiryCounts {
  NEW: number;
  VISIT_SCHEDULED: number;
  NEGOTIATION: number;
  BOOKED: number;
  CLOSED: number;
  TOTAL: number;
}

export interface InquiryListResponse {
  items: Inquiry[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
  counts: InquiryCounts;
}

export interface CreateInquiryPayload {
  name: string;
  phone: string;
  email?: string;
  propertyId?: string;
  preferredProperty?: string;
  message?: string;
  visitDate?: string;
}

export interface AdminCreateInquiryPayload extends CreateInquiryPayload {
  unitInterest?: string;
  source?: string;
  priority?: LeadPriority;
  budgetBdt?: number;
  status?: InquiryStatus;
  assignedAdvisor?: string;
  followUpDate?: string;
  adminNotes?: string;
}

export interface UpdateInquiryStatusPayload {
  name?: string;
  phone?: string;
  email?: string;
  propertyId?: string;
  preferredProperty?: string;
  unitInterest?: string;
  source?: string;
  priority?: LeadPriority;
  budgetBdt?: number | null;
  status?: InquiryStatus;
  adminNotes?: string;
  assignedAdvisor?: string;
  followUpDate?: string;
  visitDate?: string;
  message?: string;
}

export interface UpcomingScheduleItem {
  id: string;
  name: string;
  phone: string;
  status: InquiryStatus;
  kind: 'VISIT' | 'FOLLOW_UP';
  scheduledDate: string;
  visitDate: string | null;
  followUpDate: string | null;
  unitInterest: string | null;
  projectTitle: string;
}

export interface CrmAnalyticsResponse {
  pipelineCounts: InquiryCounts;
  pipelineValueBdt: number;
  conversionRate: number;
  overdueFollowUps: number;
  scheduledVisitsCount?: number;
  leadsByProject: Array<{
    projectTitle: string;
    slug: string | null;
    count: number;
  }>;
  leadsByAdvisor: Array<{
    advisor: string;
    total: number;
    active: number;
    booked: number;
  }>;
  upcomingFollowUps: Array<{
    id: string;
    name: string;
    phone: string;
    status: InquiryStatus;
    assignedAdvisor: string | null;
    followUpDate: string;
    projectTitle: string;
  }>;
  upcomingVisits?: UpcomingScheduleItem[];
  inventorySummary: {
    totalUnits: number;
    availableUnits: number;
    reservedUnits: number;
    soldUnits: number;
    byProperty: Array<{
      propertyId: string;
      title: string;
      location: string;
      status: PropertyStatus;
      type: PropertyType;
      total: number;
      available: number;
      reserved: number;
      sold: number;
    }>;
  };
  projectsSummary: {
    total: number;
    featured: number;
    ongoing: number;
    upcoming: number;
    completed: number;
  };
  billingSummary: {
    totalBilledBdt: number;
    totalCollectedBdt: number;
    totalPendingBdt: number;
    invoiceCount: number;
    paidInvoices: number;
    overdueInvoices: number;
  };
}
