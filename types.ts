
export enum Tier {
  Standard = 'Standard',
  Advanced = 'Advanced',
  Premium = 'Premium'
}

export enum UserRole {
  SuperAdmin = 'SuperAdmin',
  TenantAdmin = 'TenantAdmin',
  Researcher = 'Researcher',
  User = 'User'
}

export type ThemeMode = 'light' | 'dark' | 'system';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatarUrl?: string;
  status: 'active' | 'inactive';
  lastActive: string;
}

export interface Branding {
  primaryColor: string;
  logoUrl: string;
  fontFamily: string;
}

export interface Tenant {
  id: string;
  name: string;
  tier: Tier;
  modelId: string; // Hybrid Model Strategy
  systemInstruction: string;
  branding: Branding;
  usageCount: number; // Quota Tracking
  features: {
    canUploadDocs: boolean;
    canCustomizeBrand: boolean;
    canScheduleReports: boolean;
    messageLimit: number;
    maxContextSize: number; // Rolling Context Limit
  };
}

export interface Visualization {
  type: 'bar' | 'line' | 'pie';
  title: string;
  data: any[];
}

export interface Message {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: number;
  isThinking?: boolean;
  visualization?: Visualization;
  rating?: 'up' | 'down'; // RLHF Feedback
}

export interface DocumentFile {
  id: string;
  tenantId: string;
  name: string;
  type: string;
  size: string;
  uploadDate: string;
  status: 'indexed' | 'processing' | 'error';
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  action: string;
  target: string;
  actor: string;
  details: string;
}
