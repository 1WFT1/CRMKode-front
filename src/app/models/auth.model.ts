export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  id: number;
  email: string;
  fullName: string;
  role: string;
  token: string;
  expiresAt: Date;
}

export interface RegisterRequest {
  lastName: string;
  firstName: string;
  middleName?: string;
  email: string;
  password: string;
  role: number;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}