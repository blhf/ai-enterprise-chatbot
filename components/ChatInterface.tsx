
import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Paperclip, Share2, BrainCircuit, Sparkles, BarChart2, ThumbsUp, ThumbsDown, AlertOctagon, Plus, History, Check } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { Message, Tenant, DocumentFile, User as UserType, UserRole } from '../types';
import { generateChatResponse } from '../services/geminiService';

interface ChatInterfaceProps {
  tenant: Tenant;
  documents: DocumentFile[];
  currentUser: UserType;
  messages: Message[];
  onUpdateMessages: (messages: Message[]) => void;
  onMessageSent: () => void;
  onRateMessage: (messageId: string, rating: 'up' | 'down') => void;
  onNewChat: () => void;
}

export const ChatInterface: React.FC<ChatInterfaceProps> = ({ 
    tenant, documents, currentUser, messages, onUpdateMessages, onMessageSent, onRateMessage, onNewChat 
}) => {
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showShareToast, setShowShareToast] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Quota Check
  const isQuotaExceeded = tenant.usageCount >= tenant.features.messageLimit;

  // Training Mode Logic
  const isTrainingUser = [UserRole.TenantAdmin, UserRole.SuperAdmin, UserRole.Researcher].includes(currentUser.role);
  const [showMemoryUpdate, setShowMemoryUpdate] = useState(false);
  
  // Rolling Context Visualization
  const contextLimit = tenant.features.maxContextSize || 10;
  const messagesBeyondContextIndex = Math.max(0, messages.length - contextLimit);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, showMemoryUpdate, isLoading]);

  // Ensure input is cleared when component mounts (new chat)
  useEffect(() => {
    setInput('');
  }, []);

  const handleSend = async () => {
    if (!input.trim() || isLoading || isQuotaExceeded) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: Date.now()
    };

    const newHistory = [...messages, userMsg];
    onUpdateMessages(newHistory);
    setInput('');
    setIsLoading(true);
    
    // Notify App to increment usage
    onMessageSent();

    try {
      const history = newHistory.filter(m => !m.id.startsWith('welcome')); 
      
      const response = await generateChatResponse(
          history, 
          userMsg.content, 
          documents,
          tenant
      );

      const botMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        content: response.text,
        timestamp: Date.now(),
        visualization: response.visualization
      };

      onUpdateMessages([...newHistory, botMsg]);

      // Simulate Memory Update for Researchers
      if (isTrainingUser) {
          setTimeout(() => {
              setShowMemoryUpdate(true);
              setTimeout(() => setShowMemoryUpdate(false), 3000);
          }, 1000);
      }

    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleShare = () => {
      const mockUrl = `${window.location.origin}/#/share/${tenant.id}/conv-${Date.now()}`;
      navigator.clipboard.writeText(mockUrl);
      setShowShareToast(true);
      setTimeout(() => setShowShareToast(false), 2000);
  };

  return (
    <div className="flex flex-col h-full bg-white dark:bg-slate-800 rounded-lg shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden relative transition-colors">
      {/* Toast Notification */}
      {showShareToast && (
          <div className="absolute top-16 left-1/2 transform -translate-x-1/2 bg-slate-800 dark:bg-slate-900 text-white px-4 py-2 rounded-lg shadow-lg text-sm flex items-center gap-2 z-50 animate-in fade-in slide-in-from-top-2">
              <Check size={16} /> Link copied to clipboard
          </div>
      )}

      {/* Header */}
      <div 
        className="p-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between bg-white dark:bg-slate-800"
        style={{ borderLeft: `4px solid ${tenant.branding.primaryColor}` }}
      >
        <div className="flex items-center space-x-3">
            {tenant.features.canCustomizeBrand ? (
                <img src={tenant.branding.logoUrl} alt="Logo" className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-700 object-cover" />
            ) : (
                <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center">
                    <Bot size={18} className="text-slate-500 dark:text-slate-400" />
                </div>
            )}
          <div>
            <div className="flex items-center gap-2">
                <h2 className="font-semibold text-slate-800 dark:text-white">
                    {tenant.features.canCustomizeBrand ? tenant.name.split(' (')[0] + ' Chat' : 'AI Assistant'}
                </h2>
                {isTrainingUser && (
                    <span className="flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800">
                        <BrainCircuit size={10} />
                        TRAINING MODE
                    </span>
                )}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2">
                <span>{tenant.tier} Tier</span>
                <span className="w-1 h-1 rounded-full bg-slate-300 dark:bg-slate-600"></span>
                <span className="font-mono text-[10px] opacity-70">{tenant.modelId}</span>
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
            <button 
                type="button"
                onClick={onNewChat}
                className="p-2 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-lg transition-colors"
                title="New Chat"
            >
                <Plus size={18} />
            </button>
            <button 
                type="button"
                onClick={handleShare}
                className="p-2 text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-lg transition-colors"
                title="Share Conversation"
            >
                <Share2 size={18} />
            </button>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50 dark:bg-slate-900/50">
        {messages.map((msg, index) => {
          // Check if this message is the first one falling out of context
          const isContextBoundary = index === messagesBeyondContextIndex && index > 0;
          
          return (
            <React.Fragment key={msg.id}>
                {isContextBoundary && (
                    <div className="flex items-center justify-center my-4">
                        <div className="bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 text-[10px] px-3 py-1 rounded-full flex items-center gap-1.5 border border-slate-200 dark:border-slate-700">
                            <History size={10} />
                            Messages above this line are excluded from AI context (Rolling Limit)
                        </div>
                    </div>
                )}
                <div
                    className={`flex w-full ${msg.role === 'user' ? 'justify-end' : 'justify-start'} ${index < messagesBeyondContextIndex ? 'opacity-60 grayscale-[0.5]' : ''}`}
                >
                    <div className={`flex max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'} items-start gap-2`}>
                    <div 
                        className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-1
                        ${msg.role === 'user' ? 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300' : 'text-white'}
                        `}
                        style={msg.role === 'model' ? { backgroundColor: tenant.branding.primaryColor } : {}}
                    >
                        {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
                    </div>
                    
                    <div className="flex flex-col gap-1">
                        <div
                            className={`p-3 rounded-lg text-sm leading-relaxed shadow-sm whitespace-pre-wrap
                            ${msg.role === 'user' 
                                ? 'bg-white dark:bg-slate-700 text-slate-800 dark:text-white border border-slate-200 dark:border-slate-600' 
                                : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700'
                            }
                            `}
                        >
                            {msg.content}
                            
                            {/* Inline Chart Visualization */}
                            {msg.visualization && (
                                <div className="mt-4 p-4 bg-slate-50 dark:bg-slate-900/50 rounded-lg border border-slate-200 dark:border-slate-700 w-full min-w-[300px] h-[250px]">
                                    <div className="flex items-center gap-2 mb-2 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                                        <BarChart2 size={14} />
                                        {msg.visualization.title}
                                    </div>
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={msg.visualization.data}>
                                            <XAxis dataKey="name" fontSize={10} tickLine={false} axisLine={false} tick={{ fill: '#94a3b8' }} />
                                            <YAxis fontSize={10} tickLine={false} axisLine={false} tick={{ fill: '#94a3b8' }} />
                                            <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                                            <Bar dataKey="value" fill={tenant.branding.primaryColor} radius={[4, 4, 0, 0]} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            )}
                        </div>
                        
                        {/* Message Rating Actions */}
                        {msg.role === 'model' && !msg.id.startsWith('welcome') && (
                            <div className="flex items-center gap-2 px-1">
                                <button 
                                    type="button"
                                    onClick={() => onRateMessage(msg.id, 'up')}
                                    className={`p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors ${msg.rating === 'up' ? 'text-emerald-600' : 'text-slate-300 dark:text-slate-600'}`}
                                >
                                    <ThumbsUp size={12} />
                                </button>
                                <button 
                                    type="button"
                                    onClick={() => onRateMessage(msg.id, 'down')}
                                    className={`p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors ${msg.rating === 'down' ? 'text-red-500' : 'text-slate-300 dark:text-slate-600'}`}
                                >
                                    <ThumbsDown size={12} />
                                </button>
                            </div>
                        )}
                    </div>
                    </div>
                </div>
            </React.Fragment>
          );
        })}
        {isLoading && (
          <div className="flex justify-start w-full">
            <div className="flex items-center gap-2">
                 <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center">
                    <Bot size={16} className="text-slate-500 dark:text-slate-400" />
                 </div>
                 <div className="bg-white dark:bg-slate-800 p-3 rounded-lg border border-slate-200 dark:border-slate-700">
                    <div className="flex space-x-1">
                        <div className="w-2 h-2 bg-slate-400 dark:bg-slate-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                        <div className="w-2 h-2 bg-slate-400 dark:bg-slate-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                        <div className="w-2 h-2 bg-slate-400 dark:bg-slate-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                    </div>
                 </div>
            </div>
          </div>
        )}
        
        {/* Research Mode Feedback */}
        {showMemoryUpdate && (
            <div className="flex justify-center w-full animate-in fade-in slide-in-from-bottom-2">
                <div className="bg-amber-50 dark:bg-amber-900/30 border border-amber-100 dark:border-amber-800 text-amber-700 dark:text-amber-400 px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1.5 shadow-sm">
                    <Sparkles size={12} />
                    Insight saved to Core Memory
                </div>
            </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className={`p-4 bg-white dark:bg-slate-800 border-t border-slate-200 dark:border-slate-700 ${isTrainingUser ? 'border-t-2 border-t-amber-100 dark:border-t-amber-900/50' : ''}`}>
        {isQuotaExceeded ? (
            <div className="flex items-center justify-center gap-2 p-3 bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-900/30 rounded-lg text-red-600 dark:text-red-400 text-sm">
                <AlertOctagon size={18} />
                <span className="font-medium">Monthly message limit reached. Please upgrade to continue.</span>
            </div>
        ) : (
            <>
                {isTrainingUser && (
                     <div className="mb-2 text-[10px] text-amber-600 dark:text-amber-400 font-medium flex items-center gap-1">
                        <BrainCircuit size={12} />
                        Researcher Mode: Interactions are prioritized for model alignment.
                     </div>
                )}
                <div className="flex items-center gap-2 relative">
                  <button type="button" className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors">
                    <Paperclip size={20} />
                  </button>
                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Type your message..."
                    className="flex-1 p-3 pr-12 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-600 text-slate-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-opacity-50 transition-all placeholder:text-slate-400 dark:placeholder:text-slate-500"
                  />
                  <button
                    onClick={handleSend}
                    type="button"
                    disabled={isLoading || !input.trim()}
                    className="absolute right-2 p-2 rounded-md text-white transition-opacity hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
                    style={{ backgroundColor: tenant.branding.primaryColor }}
                  >
                    <Send size={18} />
                  </button>
                </div>
                <div className="text-center mt-2 text-[10px] text-slate-400 dark:text-slate-500">
                    AI can make mistakes. Please review sensitive information.
                </div>
            </>
        )}
      </div>
    </div>
  );
};
