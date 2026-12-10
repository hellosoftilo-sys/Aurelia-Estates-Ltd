export type AdminRole = 'SUPER_ADMIN' | 'ADMIN';

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: AdminRole;
  status?: 'ACTIVE' | 'INACTIVE';
  createdAt?: string;
}

export type StaffRole = AdminRole;
export type StaffUser = AdminUser;

export interface LoginPayload {
  email: string;
  password: string;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken?: string;
  user: AdminUser;
}

export interface UploadedFileResult {
  url: string;
  filename: string;
  originalName: string;
  mimeType: string;
  size: number;
}
