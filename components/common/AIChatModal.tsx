
import React, { useState, useEffect, useRef } from 'react';
import { UserData, Transaction } from '../../types';
import { Button, Input } from './UI';
import { BrainCircuitIcon, SendIcon, XIcon, UserIcon, FileTextIcon, BriefcaseIcon } from './Icons';
import { getAdvancedAIChatResponse, AdvancedAIResponse } from '../../services/geminiService';

interface AIChatModalProps {
  isOpen: boolean;
  onClose: () => void;
  userData: UserData;
  onAddTransaction: (transaction: Transaction) => void;
}

type Message = {
    role: 'user' | 'model';
    text: string;
}

const AIChatModal: React.FC<AIChatModalProps> = ({ isOpen, onClose, userData, onAddTransaction }) => {
  const [history, setHistory] = useState<Message[]>([]);
  const [query, setQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen && history.length === 0) {
      setHistory([{ role: 'model', text: `Hi ${userData.name}, I'm your AI financial coach. How can I help you today? You can ask me questions or give commands like "Add 5000 income from my salary".` }]);
    }
  }, [isOpen, userData.name, history.length]);
  
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [history, isLoading]);

  const handleResponseAction = (response: AdvancedAIResponse) => {
    if (response.action === 'add_transaction' && response.payload?.transaction) {
      const { type, amount, category, notes } = response.payload.transaction;
      const newTransaction: Transaction = {
        id: Date.now().toString(),
        date: new Date().toISOString(),
        type,
        amount,
        category,
        notes,
        icon: type === 'income' ? 'BriefcaseIcon' : 'FileTextIcon'
      };
      
      const budgetCategory = userData.budget?.find(c => c.name.toLowerCase() === category.toLowerCase());
      if (type === 'expense' && budgetCategory) {
          newTransaction.budgetId = budgetCategory.id;
          newTransaction.icon = budgetCategory.icon;
      }
      onAddTransaction(newTransaction);
    }
  };
  
  const handleSend = async () => {
    if (!query.trim() || isLoading) return;
    const currentQuery = query;
    const newHistory: Message[] = [...history, { role: 'user', text: currentQuery }];
    setHistory(newHistory);
    setQuery('');
    setIsLoading(true);
    
    try {
      const res = await getAdvancedAIChatResponse(currentQuery, userData, newHistory);
      if (res.responseText) {
          setHistory(prev => [...prev, { role: 'model', text: res.responseText }]);
      }
      handleResponseAction(res);
    } catch (error) {
      setHistory(prev => [...prev, { role: 'model', text: "Sorry, I'm having trouble connecting right now." }]);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-light-bg z-50 flex flex-col animate-fadeIn">
      <header className="flex items-center justify-between p-4 border-b border-gray-200 bg-white/80 backdrop-blur-lg">
        <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-full">
                <BrainCircuitIcon className="w-6 h-6 text-brand-secondary"/>
            </div>
            <h2 className="text-lg font-bold text-dark-text">AI Coach</h2>
        </div>
        <button onClick={onClose} className="p-2 rounded-full text-gray-500 hover:text-gray-800 hover:bg-gray-100">
          <XIcon className="w-6 h-6" />
        </button>
      </header>

      <main className="flex-1 p-4 overflow-y-auto space-y-4">
        {history.map((msg, i) => (
          <div key={i} className={`flex items-end gap-2 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            {msg.role === 'model' && <div className="w-8 h-8 flex-shrink-0 rounded-full bg-gray-200 flex items-center justify-center"><BrainCircuitIcon className="w-5 h-5 text-gray-600"/></div>}
            <div className={`max-w-[80%] p-3 rounded-2xl text-sm ${msg.role === 'user' ? 'bg-brand-primary text-white rounded-br-none' : 'bg-white shadow-md shadow-gray-200/60 rounded-bl-none'}`}>
               {msg.text}
            </div>
            {msg.role === 'user' && <div className="w-8 h-8 flex-shrink-0 rounded-full bg-gray-200 flex items-center justify-center"><UserIcon className="w-5 h-5 text-gray-600"/></div>}
          </div>
        ))}
         {isLoading && (
            <div className="flex items-end gap-2 justify-start">
                <div className="w-8 h-8 flex-shrink-0 rounded-full bg-gray-200 flex items-center justify-center"><BrainCircuitIcon className="w-5 h-5 text-gray-600"/></div>
                <div className="max-w-[80%] p-3 rounded-2xl bg-white shadow-md shadow-gray-200/60 rounded-bl-none flex items-center gap-2">
                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-pulse delay-0"></span>
                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-pulse delay-150"></span>
                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-pulse delay-300"></span>
                </div>
            </div>
         )}
        <div ref={chatEndRef} />
      </main>
      
      <footer className="p-4 border-t border-gray-200 bg-white/80 backdrop-blur-lg">
        <div className="flex gap-2">
          <Input label="" id="ai-chat-query" placeholder="Ask anything or give a command..." value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleSend()} />
          <Button onClick={handleSend} disabled={isLoading || !query} className="w-14 h-14 !p-0 !rounded-full shrink-0">
              <SendIcon className="w-5 h-5"/>
          </Button>
        </div>
      </footer>
    </div>
  );
};

export default AIChatModal;
