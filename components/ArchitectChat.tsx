import React, { useState, useRef, useEffect } from 'react';
import { chatWithArchitect } from '../services/geminiService';
import { ChatMessage } from '../types';

const ArchitectChat: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: '1', role: 'model', text: 'I am The Architect. How shall we optimize your workflow today?', timestamp: new Date() }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;
    
    const userMsg: ChatMessage = { id: Date.now().toString(), role: 'user', text: input, timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    try {
      // Format history for Gemini API
      const history = messages.map(m => ({
          role: m.role,
          parts: [{ text: m.text }]
      }));

      const responseText = await chatWithArchitect(history, userMsg.text);
      
      const modelMsg: ChatMessage = { 
          id: (Date.now() + 1).toString(), 
          role: 'model', 
          text: responseText || "I couldn't process that request.", 
          timestamp: new Date() 
      };
      setMessages(prev => [...prev, modelMsg]);
    } catch (e) {
      console.error(e);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="w-80 border-l border-nexus-border bg-nexus-black flex flex-col fixed right-0 top-0 h-full z-20">
      <div className="p-4 border-b border-nexus-border flex items-center justify-between">
         <span className="font-mono text-xs font-bold text-gray-300 uppercase tracking-wider">The Architect</span>
         <div className="w-2 h-2 bg-nexus-success rounded-full"></div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4" ref={scrollRef}>
        {messages.map((msg) => (
          <div key={msg.id} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
             <div className={`max-w-[90%] p-3 text-xs font-mono rounded border ${
                 msg.role === 'user' 
                 ? 'bg-nexus-border border-gray-600 text-white' 
                 : 'bg-black border-nexus-gold/30 text-nexus-gold shadow-[0_0_10px_rgba(251,191,36,0.05)]'
             }`}>
                {msg.text}
             </div>
             <span className="text-[9px] text-gray-700 mt-1 uppercase">{msg.timestamp.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
          </div>
        ))}
        {isTyping && (
             <div className="flex items-start">
                 <div className="bg-black border border-nexus-gold/30 p-2 rounded text-xs text-nexus-gold font-mono animate-pulse">
                     ...
                 </div>
             </div>
        )}
      </div>

      <div className="p-4 border-t border-nexus-border bg-nexus-panel">
        <div className="relative">
            <input 
              type="text" 
              className="w-full bg-black border border-nexus-border text-gray-300 text-xs p-3 pr-10 focus:border-nexus-gold outline-none font-mono rounded"
              placeholder="Command The Architect..."
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSend()}
            />
            <button 
                onClick={handleSend}
                className="absolute right-2 top-2 text-gray-500 hover:text-nexus-gold transition-colors"
            >
                ➞
            </button>
        </div>
      </div>
    </div>
  );
};

export default ArchitectChat;