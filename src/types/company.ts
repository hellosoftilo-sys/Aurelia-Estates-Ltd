export interface CompanyInfo {
  id: string;
  companyName: string;
  tagline: string;
  aboutSummary: string;
  mission: string | null;
  vision: string | null;
  rehabMembershipNo: string | null;
  rajukEnlistmentNo: string | null;
  yearsOfExperience: number;
  completedProjects: number;
  ongoingProjects: number;
  happyFamilies: number;
  phone: string;
  whatsappNumber: string;
  email: string;
  officeAddress: string;
  officeHours: string | null;
  mapEmbedUrl: string | null;
  latitude: number | null;
  longitude: number | null;
  updatedAt?: string;
}

export type UpdateCompanyInfoDtoLike = Partial<Omit<CompanyInfo, 'id' | 'updatedAt'>>;

