import React, { useEffect } from 'react';
import { 
  MessageSquare, FileText, Settings, LogOut, Menu, X, Shield, Sun, Moon, Monitor
} from 'lucide-react';
import { Tenant, User, UserRole, ThemeMode } from '../types';
import { MOCK_USERS } from '../constants';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  tenant: Tenant;
  currentUser: User;
  onLogout: () => void;
  setCurrentUser: (user: User) => void;
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
}

export const Layout: React.FC<LayoutProps> = ({ 
  children, activeTab, setActiveTab, tenant, currentUser, onLogout, setCurrentUser, theme, setTheme
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  // Dynamic Title for White Labeling
  useEffect(() => {
    document.title = tenant.features.canCustomizeBrand
        ? `${tenant.name.split(' (')[0]} - Portal`
        : 'Enterprise AI Platform';
  }, [tenant]);

  // Filter Nav Items based on Roles
  const canViewAdmin = currentUser.role === UserRole.SuperAdmin;
  const canViewSettings = [UserRole.TenantAdmin, UserRole.SuperAdmin].includes(currentUser.role);
  
  // Calculate Usage
  const usagePercent = Math.min((tenant.usageCount / tenant.features.messageLimit) * 100, 100);

  const NavItem = ({ id, icon: Icon, label, visible = true }: any) => {
    if (!visible) return null;

    return (
      <button
        onClick={() => {
          setActiveTab(id);
          setMobileMenuOpen(false);
        }}
        className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all
          ${activeTab === id 
            ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white font-medium' 
            : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-slate-200'}
        `}
      >
        <Icon size={20} className={activeTab === id ? '' : 'opacity-70'} style={activeTab === id ? { color: tenant.branding.primaryColor } : {}} />
        <span>{label}</span>
      </button>
    );
  };

  // Helper for demo purposes to switch users
  const cycleUserRole = () => {
      // Find current index in mock users
      const currentIndex = MOCK_USERS.findIndex(u => u.role === currentUser.role);
      const nextIndex = (currentIndex + 1) % MOCK_USERS.length;
      setCurrentUser(MOCK_USERS[nextIndex]);
  };

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-slate-900 font-sans text-slate-900 dark:text-slate-100 transition-colors duration-200">
      {/* Mobile Overlay */}
      {mobileMenuOpen && (
        <div 
            className="fixed inset-0 bg-black/50 z-40 lg:hidden"
            onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed lg:static inset-y-0 left-0 z-50 w-64 bg-white dark:bg-slate-950 border-r border-slate-200 dark:border-slate-800 transform transition-transform duration-200 ease-in-out
        ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        <div className="h-full flex flex-col">
          {/* Logo Area */}
          <div className="h-16 flex items-center px-6 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <div 
                className="w-8 h-8 rounded-lg flex items-center justify-center text-white font-bold"
                style={{ backgroundColor: tenant.branding.primaryColor }}
              >
                {tenant.name.charAt(0)}
              </div>
              <span className="font-bold text-lg tracking-tight text-slate-900 dark:text-white">
                {tenant.features.canCustomizeBrand ? tenant.name.split(' (')[0] : 'Enterprise AI'}
              </span>
            </div>
            <button 
                className="ml-auto lg:hidden text-slate-400"
                onClick={() => setMobileMenuOpen(false)}
            >
                <X size={20} />
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
            <div className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider px-4 mb-2 mt-4">Platform</div>
            <NavItem id="chat" icon={MessageSquare} label="Chat Assistant" />
            <NavItem id="docs" icon={FileText} label="Knowledge Base" />
            
            {(canViewSettings || canViewAdmin) && (
                 <div className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider px-4 mb-2 mt-8">Administration</div>
            )}
            
            <NavItem id="settings" icon={Settings} label="Platform Settings" visible={canViewSettings} />
            <NavItem id="admin" icon={Shield} label="Super Admin Panel" visible={canViewAdmin} />
          </nav>

          {/* Footer: Usage, Theme, User */}
          <div className="p-4 border-t border-slate-100 dark:border-slate-800 space-y-4">
            
            {/* Theme Toggle */}
            <div className="bg-slate-50 dark:bg-slate-900 p-1 rounded-lg flex justify-between">
                <button 
                    onClick={() => setTheme('light')}
                    className={`flex-1 p-1.5 rounded-md flex justify-center ${theme === 'light' ? 'bg-white dark:bg-slate-800 shadow-sm text-amber-500' : 'text-slate-400'}`}
                >
                    <Sun size={16} />
                </button>
                <button 
                    onClick={() => setTheme('system')}
                    className={`flex-1 p-1.5 rounded-md flex justify-center ${theme === 'system' ? 'bg-white dark:bg-slate-800 shadow-sm text-indigo-500' : 'text-slate-400'}`}
                >
                    <Monitor size={16} />
                </button>
                <button 
                    onClick={() => setTheme('dark')}
                    className={`flex-1 p-1.5 rounded-md flex justify-center ${theme === 'dark' ? 'bg-white dark:bg-slate-800 shadow-sm text-indigo-400' : 'text-slate-400'}`}
                >
                    <Moon size={16} />
                </button>
            </div>

            {/* Usage Meter for Admins */}
            {(canViewSettings) && (
                <div className="bg-slate-50 dark:bg-slate-900 p-3 rounded-lg border border-slate-200 dark:border-slate-800">
                    <div className="flex justify-between items-center text-xs text-slate-500 dark:text-slate-400 mb-2">
                        <span className="font-medium">Monthly Usage</span>
                        <span>{Math.round(usagePercent)}%</span>
                    </div>
                    <div className="h-1.5 w-full bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                        <div 
                            className={`h-full rounded-full transition-all duration-500 ${usagePercent > 90 ? 'bg-red-500' : 'bg-indigo-500'}`} 
                            style={{ width: `${usagePercent}%` }}
                        />
                    </div>
                    <div className="mt-1 text-[10px] text-slate-400 text-right">
                        {tenant.usageCount.toLocaleString()} / {tenant.features.messageLimit.toLocaleString()}
                    </div>
                </div>
            )}

            <div>
                <div className="flex items-center gap-3 p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer transition-colors" onClick={cycleUserRole} title="Click to cycle User Roles (Demo)">
                <img 
                    src={currentUser.avatarUrl} 
                    alt="User" 
                    className="w-8 h-8 rounded-full bg-slate-300 object-cover" 
                />
                <div className="overflow-hidden">
                    <p className="text-sm font-medium truncate text-slate-900 dark:text-white">{currentUser.name}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate flex items-center gap-1">
                        {currentUser.role === UserRole.Researcher ? 'Researcher' : 
                        currentUser.role === UserRole.TenantAdmin ? 'Admin' : 
                        currentUser.role === UserRole.SuperAdmin ? 'Super Admin' : 'User'}
                    </p>
                </div>
                </div>
                <button 
                    onClick={onLogout}
                    className="w-full flex items-center justify-center gap-2 text-sm text-slate-500 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 transition-colors py-2 mt-1"
                >
                    <LogOut size={16} />
                    Sign Out
                </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden bg-slate-50 dark:bg-slate-900">
        {/* Mobile Header */}
        <header className="h-16 lg:hidden bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-4">
            <button onClick={() => setMobileMenuOpen(true)}>
                <Menu className="text-slate-600 dark:text-slate-300" />
            </button>
            <span className="font-semibold text-slate-800 dark:text-white">
                {activeTab === 'chat' && 'Assistant'}
                {activeTab === 'docs' && 'Knowledge Base'}
                {activeTab === 'settings' && 'Settings'}
                {activeTab === 'admin' && 'Administration'}
            </span>
            <div className="w-6" /> {/* Spacer */}
        </header>

        <div className="flex-1 overflow-y-auto p-4 lg:p-8">
            <div className="max-w-6xl mx-auto h-full">
                {children}
            </div>
        </div>
      </main>
    </div>
  );
};