
import React, { useState } from 'react';
import { FileText, Trash2, UploadCloud, CheckCircle, Clock, AlertCircle } from 'lucide-react';
import { DocumentFile, Tenant } from '../types';

interface DocumentManagerProps {
  documents: DocumentFile[];
  onUpload: (newDocs: DocumentFile[]) => void;
  onDelete: (id: string) => void;
  tenant: Tenant;
  canUpload?: boolean;
}

export const DocumentManager: React.FC<DocumentManagerProps> = ({ 
    documents, onUpload, onDelete, tenant, canUpload = true 
}) => {
  const [isUploading, setIsUploading] = useState(false);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      setIsUploading(true);
      // Simulate upload delay
      setTimeout(() => {
        const newDocs: DocumentFile[] = (Array.from(files) as File[]).map((file, i) => ({
          id: `new-${Date.now()}-${i}`,
          tenantId: tenant.id,
          name: file.name,
          type: file.name.split('.').pop()?.toUpperCase() || 'UNKNOWN',
          size: `${(file.size / 1024 / 1024).toFixed(2)} MB`,
          uploadDate: new Date().toISOString().split('T')[0],
          status: 'processing'
        }));
        
        onUpload(newDocs);
        setIsUploading(false);
      }, 1500);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Knowledge Base</h2>
          <p className="text-slate-500 dark:text-slate-400">Manage documents for RAG grounding (Siloed for {tenant.name}).</p>
        </div>
        
        {canUpload && (
            <label 
                className={`flex items-center gap-2 px-4 py-2 text-white rounded-lg cursor-pointer hover:opacity-90 transition-all shadow-sm
                ${isUploading ? 'opacity-70 cursor-wait' : ''}`}
                style={{ backgroundColor: tenant.branding.primaryColor }}
            >
              <UploadCloud size={18} />
              <span>{isUploading ? 'Uploading...' : 'Upload Document'}</span>
              <input 
                type="file" 
                className="hidden" 
                multiple 
                accept=".pdf,.docx,.txt,.md,.pptx"
                onChange={handleUpload}
                disabled={isUploading}
              />
            </label>
        )}
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden transition-colors">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600 dark:text-slate-300">
            <thead className="bg-slate-50 dark:bg-slate-900/50 border-b border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 uppercase text-xs font-semibold">
              <tr>
                <th className="px-6 py-4">Document Name</th>
                <th className="px-6 py-4">Type</th>
                <th className="px-6 py-4">Size</th>
                <th className="px-6 py-4">Upload Date</th>
                <th className="px-6 py-4">Status</th>
                {canUpload && <th className="px-6 py-4 text-right">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
              {documents.length === 0 ? (
                <tr>
                    <td colSpan={6} className="px-6 py-8 text-center text-slate-400 dark:text-slate-500">
                        No documents uploaded for this tenant yet.
                    </td>
                </tr>
              ) : documents.map((doc) => (
                <tr key={doc.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
                  <td className="px-6 py-4 font-medium text-slate-900 dark:text-white flex items-center gap-3">
                    <div className="p-2 bg-slate-100 dark:bg-slate-700 rounded text-slate-500 dark:text-slate-400">
                      <FileText size={16} />
                    </div>
                    {doc.name}
                  </td>
                  <td className="px-6 py-4">{doc.type}</td>
                  <td className="px-6 py-4">{doc.size}</td>
                  <td className="px-6 py-4">{doc.uploadDate}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      {doc.status === 'indexed' && <CheckCircle size={14} className="text-emerald-500" />}
                      {doc.status === 'processing' && <Clock size={14} className="text-amber-500 animate-pulse" />}
                      {doc.status === 'error' && <AlertCircle size={14} className="text-red-500" />}
                      <span className={`capitalize
                        ${doc.status === 'indexed' ? 'text-emerald-700 dark:text-emerald-400' : ''}
                        ${doc.status === 'processing' ? 'text-amber-700 dark:text-amber-400' : ''}
                        ${doc.status === 'error' ? 'text-red-700 dark:text-red-400' : ''}
                      `}>
                        {doc.status}
                      </span>
                    </div>
                  </td>
                  {canUpload && (
                      <td className="px-6 py-4 text-right">
                        <button 
                          onClick={() => onDelete(doc.id)}
                          className="text-slate-400 hover:text-red-500 dark:hover:text-red-400 transition-colors p-1"
                        >
                          <Trash2 size={16} />
                        </button>
                      </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
