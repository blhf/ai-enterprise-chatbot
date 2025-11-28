
import React, { useState, useEffect } from 'react';
import { HashRouter } from 'react-router-dom';
import { Layout } from './components/Layout';
import { ChatInterface } from './components/ChatInterface';
import { DocumentManager } from './components/DocumentManager';
import { AdminPanel } from './components/AdminPanel';
import { Settings } from './components/Settings';
import { LoginPage } from './components/LoginPage';
import { MOCK_TENANTS, INITIAL_DOCS, INITIAL_AUDIT_LOGS, MOCK_USERS } from './constants';
import { DocumentFile, Tenant, Tier, AuditLogEntry, User, UserRole, ThemeMode, Message } from './types';

const getFeaturesForTier = (tier: Tier) => {
  switch (tier) {
    case Tier.Premium:
      return { 
        canUploadDocs: true, 
        canCustomizeBrand: true, 
        canScheduleReports: true, 
        messageLimit: 250000,
        maxContextSize: 100 // 100 messages memory
      };
    case Tier.Advanced:
      return { 
        canUploadDocs: true, 
        canCustomizeBrand: true, 
        canScheduleReports: false, 
        messageLimit: 50000,
        maxContextSize: 30 // 30 messages memory
      };
    case Tier.Standard:
    default:
      return { 
        canUploadDocs: true, 
        canCustomizeBrand: false, 
        canScheduleReports: false, 
        messageLimit: 10000,
        maxContextSize: 10 // 10 messages memory
      };
  }
};

const getDefaultModelForTier = (tier: Tier) => {
    switch (tier) {
        case Tier.Premium: return 'gemini-3-pro-preview';
        default: return 'gemini-2.5-flash';
    }
};

const App: React.FC = () => {
  // Auth State
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState<User>(MOCK_USERS[0]);

  // App Data State
  const [tenants, setTenants] = useState<Tenant[]>(MOCK_TENANTS);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(INITIAL_AUDIT_LOGS);
  
  const [activeTenantId, setActiveTenantId] = useState<string>(MOCK_TENANTS[1].id);
  const [activeTab, setActiveTab] = useState<string>('chat');
  const [documents, setDocuments] = useState<DocumentFile[]>([...INITIAL_DOCS]);
  
  // Chat Persistence State: Map<TenantId, Message[]>
  const [chatSessions, setChatSessions] = useState<Record<string, Message[]>>({});
  // Session Version: Used to force re-mount of ChatInterface on "New Chat"
  const [sessionVersions, setSessionVersions] = useState<Record<string, number>>({});
  
  // Theme State with Persistence
  const [theme, setTheme] = useState<ThemeMode>(() => {
      const saved = localStorage.getItem('theme');
      return (saved as ThemeMode) || 'system';
  });

  const currentTenant = tenants.find(t => t.id === activeTenantId) || tenants[0];
  const tenantDocuments = documents.filter(doc => doc.tenantId === currentTenant.id);

  // Apply Theme Effect & Persist & Listen for System Changes
  useEffect(() => {
    const root = window.document.documentElement;
    const applyTheme = (targetTheme: ThemeMode) => {
        root.classList.remove('light', 'dark');
        if (targetTheme === 'system') {
            const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
            root.classList.add(systemTheme);
        } else {
            root.classList.add(targetTheme);
        }
    };

    applyTheme(theme);
    localStorage.setItem('theme', theme);

    // Add listener for system theme changes if mode is 'system'
    if (theme === 'system') {
        const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
        const handleChange = () => applyTheme('system');
        mediaQuery.addEventListener('change', handleChange);
        return () => mediaQuery.removeEventListener('change', handleChange);
    }
  }, [theme]);

  // Initialize chat session if empty
  useEffect(() => {
      if (!chatSessions[currentTenant.id]) {
          setChatSessions(prev => ({
              ...prev,
              [currentTenant.id]: [{
                  id: `welcome-${Date.now()}`,
                  role: 'model',
                  content: `Hello! I am the ${currentTenant.name} assistant. How can I help you today?`,
                  timestamp: Date.now()
              }]
          }));
      }
  }, [currentTenant.id]); 

  const handleLogin = (user: User) => {
      setCurrentUser(user);
      setIsAuthenticated(true);
  };

  const handleLogout = () => {
      setIsAuthenticated(false);
      setActiveTab('chat');
  };

  const addAuditLog = (action: string, target: string, details: string) => {
      const newLog: AuditLogEntry = {
          id: `log-${Date.now()}`,
          timestamp: new Date().toLocaleString(),
          actor: currentUser.role === UserRole.SuperAdmin ? 'superadmin' : currentUser.name,
          action,
          target,
          details
      };
      setAuditLogs(prev => [...prev, newLog]);
  };

  const handleTenantSwitch = (id: string) => {
    setActiveTenantId(id);
    setActiveTab('chat');
  };

  const handleCreateTenant = (data: Partial<Tenant>) => {
    const newTier = data.tier || Tier.Standard;
    const newTenant: Tenant = {
        id: `t-${Date.now()}`,
        name: data.name || 'New Tenant',
        tier: newTier,
        modelId: data.modelId || getDefaultModelForTier(newTier),
        systemInstruction: data.systemInstruction || 'You are a helpful assistant.',
        branding: {
            primaryColor: data.branding?.primaryColor || '#2563eb',
            logoUrl: data.branding?.logoUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(data.name || 'New')}&background=random&color=fff`,
            fontFamily: 'Inter, sans-serif'
        },
        usageCount: 0,
        features: getFeaturesForTier(newTier)
    };
    setTenants(prev => [...prev, newTenant]);
    addAuditLog('CREATE_TENANT', newTenant.name, `Tier: ${newTier}, Model: ${newTenant.modelId}`);
  };

  const handleUpdateTenant = (id: string, data: Partial<Tenant>) => {
    setTenants(prev => prev.map(t => {
        if (t.id !== id) return t;
        
        const updatedTier = data.tier || t.tier;
        const updatedFeatures = data.tier ? getFeaturesForTier(data.tier) : t.features;
        
        // Audit log logic
        if (data.tier && data.tier !== t.tier) {
            addAuditLog('UPDATE_TIER', t.name, `${t.tier} -> ${data.tier}`);
        }
        if (data.modelId && data.modelId !== t.modelId) {
            addAuditLog('UPDATE_MODEL', t.name, `${t.modelId} -> ${data.modelId}`);
        }
        if (data.systemInstruction && data.systemInstruction !== t.systemInstruction) {
            addAuditLog('UPDATE_PROMPT', t.name, 'Updated System Instruction');
        }

        return {
            ...t,
            ...data,
            tier: updatedTier,
            features: updatedFeatures,
            branding: {
                ...t.branding,
                ...(data.branding || {})
            }
        };
    }));
  };

  const handleAddDocuments = (newDocs: DocumentFile[]) => {
      setDocuments(prev => [...prev, ...newDocs]);
      
      if (newDocs.length > 0) {
          addAuditLog('UPLOAD_DOC', currentTenant.name, `${newDocs.length} file(s): ${newDocs[0].name}...`);
      }

      setTimeout(() => {
          setDocuments(current => current.map(d => 
              d.status === 'processing' && newDocs.find(nd => nd.id === d.id) 
                ? { ...d, status: 'indexed' as const } 
                : d
          ));
      }, 3000);
  };

  const handleDeleteDocument = (id: string) => {
    if (confirm('Are you sure you want to delete this document?')) {
        const doc = documents.find(d => d.id === id);
        setDocuments(prev => prev.filter(doc => doc.id !== id));
        if (doc) {
             addAuditLog('DELETE_DOC', currentTenant.name, doc.name);
        }
    }
  };

  const handleMessageSent = () => {
      setTenants(prev => prev.map(t => {
          if (t.id === activeTenantId) {
              return { ...t, usageCount: t.usageCount + 1 };
          }
          return t;
      }));
  };

  // Chat State Handlers
  const handleUpdateMessages = (newMessages: Message[]) => {
      setChatSessions(prev => ({
          ...prev,
          [currentTenant.id]: newMessages
      }));
  };

  const handleNewChat = () => {
      // Direct reset, no confirmation for smoother UX in demo
      // 1. Force UI Re-mount by updating version key
      setSessionVersions(prev => ({
          ...prev,
          [currentTenant.id]: (prev[currentTenant.id] || 0) + 1
      }));

      // 2. Reset Chat Data
      const timestamp = Date.now();
      setChatSessions(prev => ({
          ...prev,
          [currentTenant.id]: [{
              id: `welcome-${timestamp}`,
              role: 'model',
              content: `Hello! I am the ${currentTenant.name} assistant. How can I help you today?`,
              timestamp: timestamp
          }]
      }));
  };
  
  const handleRateMessage = (msgId: string, rating: 'up' | 'down') => {
      console.log(`Message ${msgId} rated ${rating}`);
      setChatSessions(prev => {
          const tenantMessages = prev[currentTenant.id] || [];
          return {
              ...prev,
              [currentTenant.id]: tenantMessages.map(m => 
                  m.id === msgId ? { ...m, rating } : m
              )
          };
      });
  };

  const canViewAdmin = currentUser.role === UserRole.SuperAdmin;
  const canViewSettings = [UserRole.TenantAdmin, UserRole.SuperAdmin].includes(currentUser.role);
  const canUploadDocs = [UserRole.TenantAdmin, UserRole.Researcher, UserRole.SuperAdmin].includes(currentUser.role);

  if (!isAuthenticated) {
      return <LoginPage onLogin={handleLogin} />;
  }

  // Calculate a unique key for the chat interface to force re-renders on session reset or tenant switch
  const chatInterfaceKey = `${currentTenant.id}-${sessionVersions[currentTenant.id] || 0}`;

  return (
    <HashRouter>
        <Layout 
            activeTab={activeTab} 
            setActiveTab={setActiveTab}
            tenant={currentTenant}
            currentUser={currentUser}
            onLogout={handleLogout}
            setCurrentUser={setCurrentUser}
            theme={theme}
            setTheme={setTheme}
        >
            {activeTab === 'chat' && (
                <div className="h-[calc(100vh-8rem)]">
                    <ChatInterface 
                        key={chatInterfaceKey}
                        tenant={currentTenant} 
                        documents={tenantDocuments} 
                        currentUser={currentUser}
                        messages={chatSessions[currentTenant.id] || []}
                        onUpdateMessages={handleUpdateMessages}
                        onMessageSent={handleMessageSent}
                        onRateMessage={handleRateMessage}
                        onNewChat={handleNewChat}
                    />
                </div>
            )}

            {activeTab === 'docs' && (
                <DocumentManager 
                    documents={tenantDocuments} 
                    onUpload={handleAddDocuments}
                    onDelete={handleDeleteDocument}
                    tenant={currentTenant}
                    canUpload={canUploadDocs}
                />
            )}

            {activeTab === 'admin' && canViewAdmin && (
                <AdminPanel 
                    currentTenant={currentTenant} 
                    tenants={tenants}
                    auditLogs={auditLogs}
                    onSwitchTenant={handleTenantSwitch}
                    onCreateTenant={handleCreateTenant}
                    onUpdateTenant={handleUpdateTenant}
                />
            )}

            {activeTab === 'settings' && canViewSettings && (
                <Settings 
                    tenant={currentTenant} 
                    currentUser={currentUser}
                />
            )}
        </Layout>
    </HashRouter>
  );
};

export default App;
