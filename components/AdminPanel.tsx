
import React, { useState } from 'react';
import { Tenant, Tier, AuditLogEntry } from '../types';
import { Shield, Plus, Edit2, X, Check, Activity, Terminal, Cpu } from 'lucide-react';

interface AdminPanelProps {
  currentTenant: Tenant;
  tenants: Tenant[];
  auditLogs: AuditLogEntry[];
  onSwitchTenant: (tenantId: string) => void;
  onCreateTenant: (data: Partial<Tenant>) => void;
  onUpdateTenant: (id: string, data: Partial<Tenant>) => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({ 
    currentTenant, 
    tenants, 
    auditLogs,
    onSwitchTenant,
    onCreateTenant,
    onUpdateTenant 
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'general' | 'prompt'>('general');
  
  // Form State
  const [formData, setFormData] = useState({
      name: '',
      tier: Tier.Standard,
      modelId: 'gemini-2.5-flash',
      primaryColor: '#2563eb',
      logoUrl: '',
      systemInstruction: '',
  });

  const openCreateModal = () => {
      setEditingId(null);
      setFormData({ 
          name: '', 
          tier: Tier.Standard,
          modelId: 'gemini-2.5-flash', // Default
          primaryColor: '#2563eb',
          logoUrl: '',
          systemInstruction: 'You are a helpful AI assistant.',
      });
      setActiveTab('general');
      setIsModalOpen(true);
  };

  const openEditModal = (tenant: Tenant) => {
      setEditingId(tenant.id);
      setFormData({
          name: tenant.name,
          tier: tenant.tier,
          modelId: tenant.modelId,
          primaryColor: tenant.branding.primaryColor,
          logoUrl: tenant.branding.logoUrl,
          systemInstruction: tenant.systemInstruction,
      });
      setActiveTab('general');
      setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      
      const defaultLogo = `https://ui-avatars.com/api/?name=${encodeURIComponent(formData.name)}&background=${formData.primaryColor.replace('#', '')}&color=fff`;
      
      const payload: Partial<Tenant> = {
          name: formData.name,
          tier: formData.tier,
          modelId: formData.modelId,
          systemInstruction: formData.systemInstruction,
          branding: { 
            primaryColor: formData.primaryColor,
            fontFamily: 'Inter, sans-serif',
            logoUrl: formData.logoUrl || defaultLogo
          },
      };

      if (editingId) {
          onUpdateTenant(editingId, payload);
      } else {
          onCreateTenant(payload);
      }
      setIsModalOpen(false);
  };

  return (
    <div className="space-y-8 relative pb-10">
      {/* Super Admin Controls */}
      <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm transition-colors">
        <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
                <div className="p-2 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-lg">
                    <Shield size={24} />
                </div>
                <div>
                    <h2 className="text-xl font-bold text-slate-800 dark:text-white">Tenant Management</h2>
                    <p className="text-slate-500 dark:text-slate-400 text-sm">Manage tiers, models, and usage.</p>
                </div>
            </div>
            <button 
                onClick={openCreateModal}
                className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors shadow-sm font-medium"
            >
                <Plus size={18} />
                Add Tenant
            </button>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {tenants.map(tenant => {
                const usagePercent = Math.min((tenant.usageCount / tenant.features.messageLimit) * 100, 100);
                return (
                <div
                    key={tenant.id}
                    onClick={() => onSwitchTenant(tenant.id)}
                    className={`
                        relative group flex flex-col items-start p-4 rounded-xl border-2 transition-all cursor-pointer
                        ${currentTenant.id === tenant.id 
                            ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/10 ring-1 ring-indigo-500' 
                            : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 bg-white dark:bg-slate-800'}
                    `}
                >
                    {currentTenant.id === tenant.id && (
                        <span className="absolute top-2 right-2 text-indigo-600 text-xs font-bold px-2 py-1 bg-white dark:bg-slate-900 rounded-full border border-indigo-100 dark:border-indigo-900">
                            ACTIVE
                        </span>
                    )}
                    
                    <button 
                        onClick={(e) => { e.stopPropagation(); openEditModal(tenant); }}
                        className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 p-1.5 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 rounded-md text-slate-500 dark:text-slate-300 transition-all z-10"
                        title="Edit Configuration"
                    >
                        <Edit2 size={14} />
                    </button>

                    <div className="flex items-center gap-3 mb-1">
                        <img 
                            src={tenant.branding.logoUrl} 
                            alt="Logo" 
                            className="w-8 h-8 rounded-lg object-contain bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-700" 
                        />
                        <h3 className="font-bold text-slate-800 dark:text-slate-200">{tenant.name}</h3>
                    </div>

                    <div className="mt-2 flex items-center gap-2">
                        <span className={`px-2 py-0.5 rounded text-xs font-medium 
                            ${tenant.tier === Tier.Standard ? 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300' : ''}
                            ${tenant.tier === Tier.Advanced ? 'bg-violet-100 dark:bg-violet-900/30 text-violet-600 dark:text-violet-300' : ''}
                            ${tenant.tier === Tier.Premium ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-300' : ''}
                        `}>
                            {tenant.tier}
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono bg-slate-50 dark:bg-slate-900/50 px-1 rounded border border-slate-100 dark:border-slate-700">
                            {tenant.modelId}
                        </span>
                    </div>
                    
                    {/* Usage Bar */}
                    <div className="w-full mt-4">
                        <div className="flex justify-between text-[10px] text-slate-500 dark:text-slate-400 mb-1">
                            <span>Usage</span>
                            <span>{Math.round(usagePercent)}%</span>
                        </div>
                        <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                            <div 
                                className={`h-full rounded-full ${usagePercent > 90 ? 'bg-red-500' : 'bg-slate-400 dark:bg-slate-500'}`} 
                                style={{ width: `${usagePercent}%` }}
                            />
                        </div>
                    </div>

                    <div className="mt-4 w-full pt-4 border-t border-slate-100 dark:border-slate-700 grid grid-cols-2 gap-y-2 text-xs text-slate-500 dark:text-slate-400">
                        <div className="flex items-center gap-1">
                           <div className={`w-2 h-2 rounded-full ${tenant.features.canScheduleReports ? 'bg-emerald-400' : 'bg-slate-300 dark:bg-slate-600'}`} />
                           Reporting
                        </div>
                         <div className="flex items-center gap-1">
                           <div className={`w-2 h-2 rounded-full ${tenant.features.canUploadDocs ? 'bg-emerald-400' : 'bg-slate-300 dark:bg-slate-600'}`} />
                           RAG
                        </div>
                    </div>
                </div>
            )})}
        </div>
      </div>

      {/* Audit Log Table */}
      <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm transition-colors">
         <div className="flex items-center gap-2 mb-4">
            <Activity className="text-slate-500 dark:text-slate-400" size={20} />
            <h3 className="font-bold text-slate-800 dark:text-white">Global Audit Log</h3>
         </div>
         <div className="overflow-x-auto">
             <table className="w-full text-left text-xs md:text-sm">
                 <thead className="bg-slate-50 dark:bg-slate-900/50 border-b border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 uppercase">
                     <tr>
                         <th className="px-4 py-3">Timestamp</th>
                         <th className="px-4 py-3">Actor</th>
                         <th className="px-4 py-3">Action</th>
                         <th className="px-4 py-3">Target Tenant</th>
                         <th className="px-4 py-3">Details</th>
                     </tr>
                 </thead>
                 <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                     {auditLogs.slice().reverse().map(log => (
                         <tr key={log.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50">
                             <td className="px-4 py-3 font-mono text-slate-500 dark:text-slate-400">{log.timestamp}</td>
                             <td className="px-4 py-3 font-medium text-slate-900 dark:text-slate-200">{log.actor}</td>
                             <td className="px-4 py-3">
                                 <span className="px-2 py-1 bg-slate-100 dark:bg-slate-700 rounded border border-slate-200 dark:border-slate-600 font-mono text-[10px] md:text-xs dark:text-slate-300">
                                     {log.action}
                                 </span>
                             </td>
                             <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{log.target}</td>
                             <td className="px-4 py-3 text-slate-500 dark:text-slate-400 truncate max-w-xs">{log.details}</td>
                         </tr>
                     ))}
                 </tbody>
             </table>
         </div>
      </div>

      {/* Edit/Create Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-xl w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 border border-slate-200 dark:border-slate-700">
                <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between bg-slate-50 dark:bg-slate-800">
                    <h3 className="font-bold text-slate-800 dark:text-white">{editingId ? 'Configure Tenant' : 'New Tenant'}</h3>
                    <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
                        <X size={20} />
                    </button>
                </div>
                
                <div className="flex border-b border-slate-200 dark:border-slate-700 px-6 bg-white dark:bg-slate-800">
                    <button 
                        onClick={() => setActiveTab('general')}
                        className={`py-3 px-4 text-sm font-medium border-b-2 transition-colors ${activeTab === 'general' ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400' : 'border-transparent text-slate-500 dark:text-slate-400'}`}
                    >
                        General & Tier
                    </button>
                    <button 
                        onClick={() => setActiveTab('prompt')}
                        className={`py-3 px-4 text-sm font-medium border-b-2 transition-colors ${activeTab === 'prompt' ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400' : 'border-transparent text-slate-500 dark:text-slate-400'}`}
                    >
                        System Prompt
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 bg-white dark:bg-slate-800">
                    {/* General Tab */}
                    {activeTab === 'general' && (
                        <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Company Name</label>
                                    <input 
                                        type="text" 
                                        required
                                        value={formData.name}
                                        onChange={e => setFormData({...formData, name: e.target.value})}
                                        className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                        placeholder="e.g. Acme Corp"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Brand Color</label>
                                    <div className="flex items-center gap-2">
                                        <input 
                                            type="color" 
                                            value={formData.primaryColor}
                                            onChange={e => setFormData({...formData, primaryColor: e.target.value})}
                                            className="h-10 w-full rounded cursor-pointer border-0 p-1 bg-slate-100 dark:bg-slate-700"
                                        />
                                    </div>
                                </div>
                            </div>
                            
                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Subscription Tier</label>
                                <div className="grid grid-cols-3 gap-2">
                                    {(Object.keys(Tier) as Array<keyof typeof Tier>).map((key) => (
                                        <label 
                                            key={key}
                                            className={`
                                                flex flex-col items-center justify-center p-3 border rounded-lg cursor-pointer transition-all text-center
                                                ${formData.tier === Tier[key] 
                                                    ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-700 dark:text-indigo-300' 
                                                    : 'border-slate-200 dark:border-slate-600 hover:border-slate-300 dark:hover:border-slate-500 text-slate-600 dark:text-slate-400'}
                                            `}
                                        >
                                            <input 
                                                type="radio" 
                                                name="tier"
                                                value={Tier[key]}
                                                checked={formData.tier === Tier[key]}
                                                onChange={(e) => setFormData({...formData, tier: e.target.value as Tier})}
                                                className="hidden"
                                            />
                                            <span className="font-bold text-sm">{Tier[key]}</span>
                                            <span className="text-[10px] text-slate-500 dark:text-slate-400 mt-1">
                                                {key === 'Standard' && 'Flash + Docs'}
                                                {key === 'Advanced' && 'More Quota'}
                                                {key === 'Premium' && 'Pro + Reports'}
                                            </span>
                                        </label>
                                    ))}
                                </div>
                            </div>

                            {/* Hybrid Model Picker */}
                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Assigned AI Model</label>
                                <div className="relative">
                                    <select 
                                        value={formData.modelId}
                                        onChange={e => setFormData({...formData, modelId: e.target.value})}
                                        className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 appearance-none bg-slate-50"
                                    >
                                        <option value="gemini-2.5-flash">Gemini 2.5 Flash (Fast & Cheap)</option>
                                        <option value="gemini-3-pro-preview">Gemini 3 Pro (Complex Reasoning)</option>
                                        <option value="gemini-2.0-flash-thinking-exp-1219">Gemini 2 Flash Thinking (Experimental)</option>
                                    </select>
                                    <Cpu size={16} className="absolute right-3 top-3 text-slate-400" />
                                </div>
                                <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1">Overrides default tier model. Higher costs may apply for Pro.</p>
                            </div>
                            
                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Logo URL</label>
                                <input 
                                    type="text" 
                                    value={formData.logoUrl}
                                    onChange={e => setFormData({...formData, logoUrl: e.target.value})}
                                    className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono text-xs"
                                    placeholder="https://..."
                                />
                            </div>
                        </div>
                    )}

                    {/* System Prompt Tab */}
                    {activeTab === 'prompt' && (
                         <div className="space-y-4">
                             <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-900/30 p-3 rounded-lg flex gap-3 text-sm text-amber-800 dark:text-amber-300">
                                <Terminal size={18} className="mt-0.5" />
                                <p>System prompts define the persona and constraints of the AI. Changes take effect immediately for new chat sessions.</p>
                             </div>
                             <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">System Instruction</label>
                                <textarea 
                                    value={formData.systemInstruction}
                                    onChange={e => setFormData({...formData, systemInstruction: e.target.value})}
                                    className="w-full h-48 px-3 py-2 border border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono text-sm"
                                    placeholder="You are a helpful assistant..."
                                />
                             </div>
                         </div>
                    )}

                    <div className="pt-6 flex gap-3 border-t border-slate-100 dark:border-slate-700 mt-6">
                        <button 
                            type="button"
                            onClick={() => setIsModalOpen(false)}
                            className="flex-1 px-4 py-2 text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 rounded-lg font-medium transition-colors"
                        >
                            Cancel
                        </button>
                        <button 
                            type="submit"
                            className="flex-1 px-4 py-2 text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg font-medium transition-colors flex justify-center items-center gap-2"
                        >
                            <Check size={18} />
                            Save Configuration
                        </button>
                    </div>
                </form>
            </div>
        </div>
      )}
    </div>
  );
};
