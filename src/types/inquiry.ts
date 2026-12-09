export type InquiryStatus = 'NEW' | 'CONTACTED' | 'CLOSED';

export interface InquiryPropertyRef {
  id: string;
  title: string;
  slug: string;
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
  adminNotes: string | null;
  createdAt: string;
  updatedAt: string;
  property?: InquiryPropertyRef | null;
}

export interface InquiryCounts {
  NEW: number;
  CONTACTED: number;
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

export interface UpdateInquiryStatusPayload {
  status: InquiryStatus;
  adminNotes?: string;
}
