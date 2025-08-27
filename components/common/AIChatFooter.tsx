
import React, { useState, useEffect, useRef } from 'react';
import { UserData, Transaction, SavingsGoal } from '../../types';
import { Button, Input } from './UI';
import { BrainCircuitIcon, SendIcon, UserIcon, ChevronDownIcon } from './Icons';
import { getAdvancedAIChatResponse, AdvancedAIResponse } from '../../services/geminiService';

interface AIChatFooterProps {
  userData: UserData;
  onAddTransaction: (transaction: Transaction) => void;
  onAddToSavingsGoal: (goalId: string, amount: number) => void;
  setActiveView: (view: string) => void;
}

type Message = {
    role: 'user' | 'model';
    text: string;
}

const AIChatFooter: React.FC<AIChatFooterProps> = ({ userData, onAddTransaction, onAddToSavingsGoal, setActiveView }) => {
    const [isExpanded, setIsExpanded] = useState(false);
    const [messages, setMessages] = useState<Message[]>([]);
    const [query, setQuery] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const chatEndRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    
    useEffect(() => {
        if (isExpanded) {
            if (messages.length === 0) {
                 setMessages([{ role: 'model', text: `Hi ${userData.name}! I'm your AI financial coach. How can I help? Try saying "Add 500 expense for food" or "Show me my budget".` }]);
            }
        }
    }, [isExpanded, messages.length, userData.name]);

    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, isLoading]);

    const handleResponseAction = (response: AdvancedAIResponse) => {
        switch (response.action) {
            case 'add_transaction':
                if (response.payload?.transaction) {
                    const { type, amount, category, notes } = response.payload.transaction;
                    const newTransaction: Transaction = {
                        id: Date.now().toString(),
                        date: new Date().toISOString(),
                        type, amount, category, notes,
                        icon: type === 'income' ? 'BriefcaseIcon' : 'FileTextIcon'
                    };
                    const budgetCat = userData.budget?.find(b => b.name.toLowerCase() === category.toLowerCase());
                    if (type === 'expense' && budgetCat) {
                        newTransaction.budgetId = budgetCat.id;
                        newTransaction.icon = budgetCat.icon;
                    }
                    onAddTransaction(newTransaction);
                }
                break;
            case 'add_to_goal':
                if (response.payload?.goalContribution) {
                    const { goalId, amount } = response.payload.goalContribution;
                    onAddToSavingsGoal(goalId, amount);
                }
                break;
            case 'navigate':
                if (response.payload?.navigationTarget) {
                    setActiveView(response.payload.navigationTarget);
                    setIsExpanded(false); // Close chat on navigation
                }
                break;
            default:
                break;
        }
    };

    const handleSend = async () => {
        if (!query.trim() || isLoading) return;
        const currentQuery = query;
        const newMessages: Message[] = [...messages, { role: 'user', text: currentQuery }];
        setMessages(newMessages);
        setQuery('');
        setIsLoading(true);

        try {
            const res = await getAdvancedAIChatResponse(currentQuery, userData, newMessages);
            if (res.responseText) {
                 setMessages(prev => [...prev, { role: 'model', text: res.responseText }]);
            }
            handleResponseAction(res);
        } catch (error) {
            setMessages(prev => [...prev, { role: 'model', text: "Sorry, I'm having trouble connecting right now." }]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="w-full max-w-4xl mx-auto">
            {/* Expandable Chat History Panel */}
            <div 
                className={`bg-white/95 backdrop-blur-xl rounded-t-2xl shadow-2xl border-t border-x border-gray-200/80 transition-all duration-300 ease-in-out overflow-hidden flex flex-col ${isExpanded ? 'max-h-[75vh]' : 'max-h-0'}`}
            >
                <header 
                    className="flex items-center justify-between p-4 border-b border-gray-200 cursor-pointer"
                    onClick={() => setIsExpanded(false)}
                >
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-blue-100 rounded-full">
                            <BrainCircuitIcon className="w-6 h-6 text-brand-secondary"/>
                        </div>
                        <h2 className="text-lg font-bold text-dark-text">Truvo AI Guide</h2>
                    </div>
                    <button className="p-2 rounded-full text-gray-500 hover:text-gray-800 hover:bg-gray-100">
                        <ChevronDownIcon className="w-6 h-6" />
                    </button>
                </header>
                
                <main className="flex-1 p-4 overflow-y-auto space-y-4">
                    {messages.map((msg, i) => (
                      <div key={i} className={`flex items-end gap-2 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        {msg.role === 'model' && <div className="w-8 h-8 flex-shrink-0 rounded-full bg-gray-200 flex items-center justify-center"><BrainCircuitIcon className="w-5 h-5 text-gray-600"/></div>}
                        <div className={`max-w-[80%] p-3 rounded-2xl text-sm ${msg.role === 'user' ? 'bg-brand-primary text-white rounded-br-none' : 'bg-white shadow-sm rounded-bl-none'}`}>
                            {msg.text}
                        </div>
                      </div>
                    ))}
                    {isLoading && (
                        <div className="flex items-end gap-2 justify-start">
                            <div className="w-8 h-8 flex-shrink-0 rounded-full bg-gray-200 flex items-center justify-center"><BrainCircuitIcon className="w-5 h-5 text-gray-600"/></div>
                            <div className="p-3 rounded-2xl bg-white shadow-sm rounded-bl-none flex items-center gap-2">
                                <span className="w-2 h-2 bg-gray-400 rounded-full animate-pulse delay-0"></span>
                                <span className="w-2 h-2 bg-gray-400 rounded-full animate-pulse delay-150"></span>
                                <span className="w-2 h-2 bg-gray-400 rounded-full animate-pulse delay-300"></span>
                            </div>
                        </div>
                    )}
                    <div ref={chatEndRef} />
                </main>
            </div>

            {/* Always-visible Input Bar */}
            <footer className={`p-2 h-20 flex items-center bg-white/95 backdrop-blur-xl border-t border-gray-200/80 ${!isExpanded ? 'rounded-2xl border-x shadow-2xl' : ''}`}>
                <div className="w-full flex gap-2 items-center">
                    <Input 
                        ref={inputRef}
                        label="" 
                        id="ai-chat-query" 
                        placeholder="Ask Truvo AI..." 
                        className="!py-3"
                        value={query} 
                        onFocus={() => setIsExpanded(true)}
                        onChange={(e) => setQuery(e.target.value)} 
                        onKeyDown={(e) => e.key === 'Enter' && handleSend()} 
                    />
                    <Button onClick={handleSend} disabled={isLoading || !query} className="!p-3.5 shrink-0 rounded-full">
                        <SendIcon className="w-5 h-5"/>
                    </Button>
                </div>
            </footer>
        </div>
    );
};

export default AIChatFooter;
