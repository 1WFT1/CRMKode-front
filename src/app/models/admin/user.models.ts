export interface User {
  id: number;
  lastName: string;
  firstName: string;
  middleName?: string;
  email: string;
  role: string;
  isActive: boolean;
  createdAt: Date;
  lastLoginAt?: Date;
  dealsCount: number;
}