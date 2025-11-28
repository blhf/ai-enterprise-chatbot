
import React, { useState } from 'react';
import { User, UserRole } from '../types';
import { MOCK_USERS } from '../constants';
import { Shield, Lock, ArrowRight, BrainCircuit, Building2 } from 'lucide-react';

interface LoginPageProps {
  onLogin: (user: User) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    // Simulate API call
    setTimeout(() => {
      // Default to first user if manual entry, just for demo
      onLogin(MOCK_USERS[0]);
      setIsLoading(false);
    }, 1000);
  };

  const handleDemoLogin = (role: UserRole) => {
    setIsLoading(true);
    setTimeout(() => {
      const user = MOCK_USERS.find(u => u.role === role) || MOCK_USERS[0];
      onLogin(user);
      setIsLoading(false);
    }, 800);
  };

  return (
    <div className="min-h-screen flex bg-white dark:bg-slate-900 transition-colors">
      {/* Left Panel - Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-slate-900 relative overflow-hidden flex-col justify-between p-12 text-white">
        <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
           <div className="absolute top-10 left-10 w-64 h-64 bg-indigo-500 rounded-full blur-[100px]"></div>
           <div className="absolute bottom-10 right-10 w-80 h-80 bg-emerald-500 rounded-full blur-[100px]"></div>
        </div>
        
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-indigo-500 rounded-lg flex items-center justify-center font-bold text-xl shadow-lg shadow-indigo-500/20">
              E
            </div>
            <span className="font-bold text-2xl tracking-tight">Enterprise AI</span>
          </div>
          <p className="text-slate-400 text-sm">White-label Conversational Platform</p>
        </div>

        <div className="relative z-10 space-y-8 max-w-md">
          <h1 className="text-4xl font-bold leading-tight">
            Secure, Private AI for your Organization.
          </h1>
          <p className="text-slate-300 text-lg leading-relaxed">
            Deploy isolated RAG instances, connect your transactional databases, and manage multi-tenant access with enterprise-grade security.
          </p>
          
          <div className="flex gap-4 pt-4">
             <div className="flex flex-col gap-2">
                <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center border border-white/10">
                   <Shield className="text-emerald-400" />
                </div>
                <span className="text-sm font-medium">SOC2 Ready</span>
             </div>
             <div className="flex flex-col gap-2">
                <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center border border-white/10">
                   <Lock className="text-indigo-400" />
                </div>
                <span className="text-sm font-medium">Siloed Data</span>
             </div>
             <div className="flex flex-col gap-2">
                <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center border border-white/10">
                   <BrainCircuit className="text-amber-400" />
                </div>
                <span className="text-sm font-medium">Custom Models</span>
             </div>
          </div>
        </div>

        <div className="relative z-10 text-xs text-slate-500">
           © 2025 Enterprise AI Platform. All rights reserved.
        </div>
      </div>

      {/* Right Panel - Login Form */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-12 bg-slate-50 dark:bg-slate-950">
        <div className="w-full max-w-md space-y-8">
          <div className="text-center lg:text-left">
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white">Welcome back</h2>
            <p className="mt-2 text-slate-600 dark:text-slate-400">Please sign in to your account.</p>
          </div>

          {/* Quick Login for Demo */}
          <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm space-y-4">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Select Persona (Demo Mode)</p>
            
            <button 
              onClick={() => handleDemoLogin(UserRole.SuperAdmin)}
              disabled={isLoading}
              className="w-full flex items-center gap-4 p-3 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-indigo-500 dark:hover:border-indigo-500 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 transition-all group text-left"
            >
              <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center group-hover:bg-indigo-100 dark:group-hover:bg-indigo-900/40 transition-colors">
                <Shield className="text-slate-600 dark:text-slate-300 group-hover:text-indigo-600 dark:group-hover:text-indigo-400" size={20} />
              </div>
              <div className="flex-1">
                <div className="font-semibold text-slate-800 dark:text-slate-200">Super Admin</div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Full system control & tenant management</div>
              </div>
              <ArrowRight size={16} className="text-slate-300 dark:text-slate-600 group-hover:text-indigo-500" />
            </button>

            <button 
              onClick={() => handleDemoLogin(UserRole.TenantAdmin)}
              disabled={isLoading}
              className="w-full flex items-center gap-4 p-3 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-violet-500 dark:hover:border-violet-500 hover:bg-violet-50 dark:hover:bg-violet-900/20 transition-all group text-left"
            >
              <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center group-hover:bg-violet-100 dark:group-hover:bg-violet-900/40 transition-colors">
                <Building2 className="text-slate-600 dark:text-slate-300 group-hover:text-violet-600 dark:group-hover:text-violet-400" size={20} />
              </div>
              <div className="flex-1">
                <div className="font-semibold text-slate-800 dark:text-slate-200">Tenant Admin</div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Manage users, docs & integration</div>
              </div>
              <ArrowRight size={16} className="text-slate-300 dark:text-slate-600 group-hover:text-violet-500" />
            </button>

            <button 
              onClick={() => handleDemoLogin(UserRole.Researcher)}
              disabled={isLoading}
              className="w-full flex items-center gap-4 p-3 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-amber-500 dark:hover:border-amber-500 hover:bg-amber-50 dark:hover:bg-amber-900/20 transition-all group text-left"
            >
              <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center group-hover:bg-amber-100 dark:group-hover:bg-amber-900/40 transition-colors">
                <BrainCircuit className="text-slate-600 dark:text-slate-300 group-hover:text-amber-600 dark:group-hover:text-amber-400" size={20} />
              </div>
              <div className="flex-1">
                <div className="font-semibold text-slate-800 dark:text-slate-200">AI Researcher</div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Train models & validate memory</div>
              </div>
              <ArrowRight size={16} className="text-slate-300 dark:text-slate-600 group-hover:text-amber-500" />
            </button>
          </div>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-slate-200 dark:border-slate-700" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-slate-50 dark:bg-slate-950 px-2 text-slate-500 dark:text-slate-500">Or continue with email</span>
            </div>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Email address</label>
              <input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                placeholder="you@company.com"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Password</label>
              <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                placeholder="••••••••"
              />
            </div>
            <button 
              type="submit" 
              disabled={isLoading}
              className="w-full py-2.5 bg-slate-900 dark:bg-indigo-600 text-white font-semibold rounded-lg hover:bg-slate-800 dark:hover:bg-indigo-700 transition-colors disabled:opacity-70 disabled:cursor-not-allowed flex justify-center"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                'Sign in'
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
