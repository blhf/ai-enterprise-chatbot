
import React, { useState } from 'react';
import { Tenant, User, UserRole } from '../types';
import { Users, Plus, Shield, Trash2, KeyRound, Ban, CheckCircle, Mail } from 'lucide-react';
import { MOCK_USERS } from '../constants';

interface SettingsProps {
  tenant: Tenant;
  currentUser: User;
}

export const Settings: React.FC<SettingsProps> = ({ tenant, currentUser }) => {
  const [activeSection, setActiveSection] = useState<'users'>('users');
  const [users, setUsers] = useState<User[]>(MOCK_USERS);
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [toast, setToast] = useState<{message: string, type: 'success' | 'neutral'} | null>(null);
  
  // User Form State
  const [newUser, setNewUser] = useState({ name: '', email: '', role: UserRole.User });

  const showToast = (message: string, type: 'success' | 'neutral' = 'success') => {
      setToast({ message, type });
      setTimeout(() => setToast(null), 3000);
  };

  const handleAddUser = (e: React.FormEvent) => {
      e.preventDefault();
      const user: User = {
          id: `u-${Date.now()}`,
          name: newUser.name,
          email: newUser.email,
          role: newUser.role,
          status: 'active',
          lastActive: 'Never',
          avatarUrl: `https://ui-avatars.com/api/?name=${encodeURIComponent(newUser.name)}&background=random`
      };
      setUsers([...users, user]);
      setIsUserModalOpen(false);
      setNewUser({ name: '', email: '', role: UserRole.User });
      showToast(`Invitation sent to ${user.email}`, 'success');
  };

  const handleRemoveUser = (id: string) => {
      if(confirm('Are you sure you want to permanently remove this user?')) {
          setUsers(users.filter(u => u.id !== id));
          showToast('User removed from team', 'neutral');
      }
  };

  const handleResetPassword = (email: string) => {
      // Logic to trigger password reset email
      showToast(`Password reset instructions sent to ${email}`, 'success');
  };

  const handleToggleStatus = (userId: string) => {
      setUsers(users.map(u => {
          if (u.id === userId) {
              const newStatus = u.status === 'active' ? 'inactive' : 'active';
              showToast(`User ${u.name} is now ${newStatus}`, 'neutral');
              return { ...u, status: newStatus as 'active' | 'inactive' };
          }
          return u;
      }));
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 relative">
      {/* Toast Notification */}
      {toast && (
          <div className="absolute top-0 right-0 z-50 animate-in fade-in slide-in-from-top-2">
              <div className={`flex items-center gap-2 px-4 py-3 rounded-lg shadow-lg text-sm font-medium
                  ${toast.type === 'success' ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-white'}
              `}>
                  {toast.type === 'success' ? <CheckCircle size={16} /> : <Mail size={16} />}
                  {toast.message}
              </div>
          </div>
      )}

      <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Platform Settings</h2>
          <div className="flex bg-white dark:bg-slate-800 p-1 rounded-lg border border-slate-200 dark:border-slate-700">
             <button 
                onClick={() => setActiveSection('users')}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors flex items-center gap-2
                    ${activeSection === 'users' ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'}`}
             >
                <Users size={16} /> Team Management
             </button>
          </div>
      </div>

      {activeSection === 'users' && (
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden transition-colors">
              <div className="p-6 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center">
                  <div>
                      <h3 className="font-bold text-slate-800 dark:text-white">Team Members</h3>
                      <p className="text-sm text-slate-500 dark:text-slate-400">Manage access, roles, and security for {tenant.name}.</p>
                  </div>
                  <button 
                    onClick={() => setIsUserModalOpen(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors text-sm font-medium"
                  >
                      <Plus size={16} /> Add User
                  </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 dark:bg-slate-900/50 text-slate-500 dark:text-slate-400 font-medium border-b border-slate-100 dark:border-slate-700">
                        <tr>
                            <th className="px-6 py-3">User</th>
                            <th className="px-6 py-3">Role</th>
                            <th className="px-6 py-3">Status</th>
                            <th className="px-6 py-3 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                        {users.map(user => (
                            <tr key={user.id} className={`transition-colors ${user.status === 'inactive' ? 'bg-slate-50/50 dark:bg-slate-800/50 opacity-60' : 'hover:bg-slate-50 dark:hover:bg-slate-700/50'}`}>
                                <td className="px-6 py-4">
                                    <div className="flex items-center gap-3">
                                        <div className="relative">
                                            <img src={user.avatarUrl} className="w-9 h-9 rounded-full bg-slate-200 object-cover" alt="" />
                                            {user.status === 'active' && (
                                                <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 border-2 border-white dark:border-slate-800 rounded-full"></div>
                                            )}
                                        </div>
                                        <div>
                                            <div className="font-medium text-slate-900 dark:text-slate-200">{user.name}</div>
                                            <div className="text-xs text-slate-500 dark:text-slate-400 font-mono">{user.email}</div>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-6 py-4">
                                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border
                                        ${user.role === UserRole.TenantAdmin ? 'bg-violet-50 dark:bg-violet-900/30 text-violet-700 dark:text-violet-300 border-violet-100 dark:border-violet-900' : ''}
                                        ${user.role === UserRole.Researcher ? 'bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 border-amber-100 dark:border-amber-900' : ''}
                                        ${user.role === UserRole.User ? 'bg-slate-50 dark:bg-slate-700/50 text-slate-600 dark:text-slate-300 border-slate-100 dark:border-slate-700' : ''}
                                    `}>
                                        {user.role === UserRole.TenantAdmin && <Shield size={10} />}
                                        {user.role === UserRole.Researcher && <Users size={10} />}
                                        {user.role}
                                    </span>
                                </td>
                                <td className="px-6 py-4">
                                    <span className={`flex items-center gap-1.5 text-xs font-medium ${user.status === 'active' ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-500 dark:text-slate-400'}`}>
                                        <div className={`w-1.5 h-1.5 rounded-full ${user.status === 'active' ? 'bg-emerald-500' : 'bg-slate-400'}`} />
                                        {user.status === 'active' ? 'Active' : 'Suspended'}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-right">
                                    <div className="flex items-center justify-end gap-1">
                                        <button 
                                            onClick={() => handleResetPassword(user.email)}
                                            className="p-1.5 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 rounded-md transition-colors"
                                            title="Send Password Reset Email"
                                        >
                                            <KeyRound size={16} />
                                        </button>
                                        <button 
                                            onClick={() => handleToggleStatus(user.id)}
                                            className={`p-1.5 rounded-md transition-colors ${
                                                user.status === 'active' 
                                                ? 'text-slate-400 hover:text-amber-600 dark:hover:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-900/30' 
                                                : 'text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-900/30'
                                            }`}
                                            title={user.status === 'active' ? "Deactivate User" : "Activate User"}
                                        >
                                            {user.status === 'active' ? <Ban size={16} /> : <CheckCircle size={16} />}
                                        </button>
                                        <div className="w-px h-4 bg-slate-200 dark:bg-slate-700 mx-1"></div>
                                        <button 
                                            onClick={() => handleRemoveUser(user.id)}
                                            className="p-1.5 text-slate-400 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-md transition-colors"
                                            title="Remove User"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
              </div>
          </div>
      )}

      {/* Add User Modal */}
      {isUserModalOpen && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
              <div className="bg-white dark:bg-slate-800 rounded-xl shadow-xl max-w-md w-full p-6 animate-in fade-in zoom-in-95 border border-slate-200 dark:border-slate-700">
                  <h3 className="text-lg font-bold mb-4 text-slate-900 dark:text-white">Add Team Member</h3>
                  <form onSubmit={handleAddUser} className="space-y-4">
                      <div>
                          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Full Name</label>
                          <input 
                            required
                            type="text" 
                            className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                            value={newUser.name}
                            onChange={e => setNewUser({...newUser, name: e.target.value})}
                          />
                      </div>
                      <div>
                          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Email Address</label>
                          <input 
                            required
                            type="email" 
                            className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                            value={newUser.email}
                            onChange={e => setNewUser({...newUser, email: e.target.value})}
                          />
                      </div>
                      <div>
                          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Role</label>
                          <select 
                             className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                             value={newUser.role}
                             onChange={e => setNewUser({...newUser, role: e.target.value as UserRole})}
                          >
                              <option value={UserRole.User}>Standard User</option>
                              <option value={UserRole.Researcher}>Researcher (AI Training)</option>
                              <option value={UserRole.TenantAdmin}>Tenant Admin</option>
                          </select>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                              {newUser.role === UserRole.Researcher && "Researchers contribute to AI memory and training loops."}
                              {newUser.role === UserRole.TenantAdmin && "Full access to settings and user management."}
                              {newUser.role === UserRole.User && "Standard access to Chat and Documents."}
                          </p>
                      </div>
                      <div className="flex gap-3 mt-6">
                          <button 
                            type="button" 
                            onClick={() => setIsUserModalOpen(false)}
                            className="flex-1 py-2 text-slate-600 dark:text-slate-300 font-medium hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
                          >
                              Cancel
                          </button>
                          <button 
                            type="submit" 
                            className="flex-1 py-2 bg-indigo-600 text-white font-medium hover:bg-indigo-700 rounded-lg transition-colors"
                          >
                              Send Invite
                          </button>
                      </div>
                  </form>
              </div>
          </div>
      )}
    </div>
  );
};
