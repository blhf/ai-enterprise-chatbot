
import { Tenant, Tier, AuditLogEntry, User, UserRole } from './types';

export const MOCK_USERS: User[] = [
    {
        id: 'u-0',
        name: 'Dave Super',
        email: 'dave@platform.com',
        role: UserRole.SuperAdmin,
        status: 'active',
        lastActive: 'Now',
        avatarUrl: 'https://ui-avatars.com/api/?name=Super+Admin&background=1e293b&color=fff'
    },
    {
        id: 'u-1',
        name: 'Alice Admin',
        email: 'alice@techflow.com',
        role: UserRole.TenantAdmin,
        status: 'active',
        lastActive: 'Just now',
        avatarUrl: 'https://ui-avatars.com/api/?name=Alice+Admin&background=random'
    },
    {
        id: 'u-2',
        name: 'Bob User',
        email: 'bob@techflow.com',
        role: UserRole.User,
        status: 'active',
        lastActive: '2 hours ago',
        avatarUrl: 'https://ui-avatars.com/api/?name=Bob+User&background=random'
    },
    {
        id: 'u-3',
        name: 'Dr. Sarah Research',
        email: 'sarah@techflow.com',
        role: UserRole.Researcher,
        status: 'active',
        lastActive: '5 mins ago',
        avatarUrl: 'https://ui-avatars.com/api/?name=Sarah+Research&background=random'
    }
];

export const MOCK_TENANTS: Tenant[] = [
  {
    id: 't-std',
    name: 'Acme Startups (Std)',
    tier: Tier.Standard,
    modelId: 'gemini-2.5-flash',
    systemInstruction: 'You are a helpful assistant for startup founders. Keep answers concise and encouraging.',
    branding: {
      primaryColor: '#2563eb',
      logoUrl: 'https://ui-avatars.com/api/?name=Acme+Startups&background=2563eb&color=fff',
      fontFamily: 'Inter, sans-serif',
    },
    usageCount: 8540, // Near limit
    features: {
      canUploadDocs: true,
      canCustomizeBrand: false,
      canScheduleReports: false,
      messageLimit: 10000,
      maxContextSize: 10, // Short memory
    }
  },
  {
    id: 't-adv',
    name: 'TechFlow Corp (Adv)',
    tier: Tier.Advanced,
    modelId: 'gemini-2.5-flash',
    systemInstruction: 'You are a corporate knowledge assistant. Always cite documents when possible. Be formal.',
    branding: {
      primaryColor: '#7c3aed',
      logoUrl: 'https://ui-avatars.com/api/?name=TechFlow&background=7c3aed&color=fff',
      fontFamily: 'Inter, sans-serif',
    },
    usageCount: 12500,
    features: {
      canUploadDocs: true,
      canCustomizeBrand: true,
      canScheduleReports: false,
      messageLimit: 50000,
      maxContextSize: 30, // Medium memory
    }
  },
  {
    id: 't-prm',
    name: 'Global Enterprise (Prm)',
    tier: Tier.Premium,
    modelId: 'gemini-3-pro-preview', // High-end model for premium
    systemInstruction: 'You are an executive assistant. Prioritize strategic insights. Use bullet points.',
    branding: {
      primaryColor: '#059669',
      logoUrl: 'https://ui-avatars.com/api/?name=Global+Ent&background=059669&color=fff',
      fontFamily: 'Inter, sans-serif',
    },
    usageCount: 45200,
    features: {
      canUploadDocs: true,
      canCustomizeBrand: true,
      canScheduleReports: true,
      messageLimit: 250000,
      maxContextSize: 100, // Deep memory
    }
  }
];

export const INITIAL_DOCS = [
  { id: '1', tenantId: 't-adv', name: 'Q3_Financial_Report.pdf', type: 'PDF', size: '2.4 MB', uploadDate: '2023-10-15', status: 'indexed' },
  { id: '2', tenantId: 't-adv', name: 'Employee_Handbook_v2.docx', type: 'DOCX', size: '1.1 MB', uploadDate: '2023-11-01', status: 'indexed' },
  { id: '3', tenantId: 't-prm', name: 'Product_Roadmap_2025.pptx', type: 'PPTX', size: '5.6 MB', uploadDate: '2023-11-20', status: 'processing' },
  { id: '4', tenantId: 't-prm', name: 'Global_Compliance_ISO.pdf', type: 'PDF', size: '8.2 MB', uploadDate: '2023-11-22', status: 'indexed' },
  { id: '5', tenantId: 't-std', name: 'Pitch_Deck_Draft.pdf', type: 'PDF', size: '1.5 MB', uploadDate: '2023-12-01', status: 'indexed' },
] as const;

export const INITIAL_AUDIT_LOGS: AuditLogEntry[] = [
    { id: 'log-1', timestamp: '2023-11-28 08:30', action: 'CREATE_TENANT', target: 'Acme Startups', actor: 'superadmin', details: 'Tier: Standard' },
    { id: 'log-2', timestamp: '2023-11-28 09:15', action: 'UPDATE_TIER', target: 'TechFlow Corp', actor: 'superadmin', details: 'Standard -> Advanced' },
    { id: 'log-3', timestamp: '2023-11-28 10:45', action: 'UPLOAD_DOC', target: 'Global Enterprise', actor: 'user-22', details: 'Global_Compliance_ISO.pdf' },
];
