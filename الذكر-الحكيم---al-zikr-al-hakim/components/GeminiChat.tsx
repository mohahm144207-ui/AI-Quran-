import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage, AppLanguage } from '../types';
import { getChatResponse } from '../services/geminiService';
import { UI_TRANSLATIONS, SUGGESTED_QUESTIONS_BY_LANG } from '../services/translations';
import { Send, Bot, User, Sparkles } from './Icons';

interface GeminiChatProps {
  language: AppLanguage;
}

const GeminiChat: React.FC<GeminiChatProps> = ({ language }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const t = UI_TRANSLATIONS[language] || UI_TRANSLATIONS[AppLanguage.ENG];

  // Reset or initialize greeting whenever language changes
  useEffect(() => {
    setMessages([
      { 
        role: 'model', 
        content: t.chat_greeting 
      }
    ]);
  }, [language]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(scrollToBottom, [messages]);

  const handleSend = async (textToSend?: string) => {
    const text = (textToSend || input).trim();
    if (!text || isLoading) return;

    const userMsg: ChatMessage = { role: 'user', content: text };
    setMessages(prev => [...prev, userMsg]);
    if (!textToSend) {
      setInput('');
    }
    setIsLoading(true);

    // Format history for API
    const history = messages.map(m => ({ role: m.role, content: m.content }));
    
    const responseText = await getChatResponse(history, text, language);
    
    const botMsg: ChatMessage = { role: 'model', content: responseText };
    setMessages(prev => [...prev, botMsg]);
    setIsLoading(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const suggestedQuestions = SUGGESTED_QUESTIONS_BY_LANG[language] || SUGGESTED_QUESTIONS_BY_LANG[AppLanguage.ENG];

  return (
    <div className="max-w-4xl mx-auto h-[calc(100vh-220px)] flex flex-col bg-theme-card rounded-2xl shadow-xl border border-theme-border overflow-hidden theme-transition">
      {/* Header */}
      <div className="bg-theme-accent p-4 text-white flex items-center justify-between theme-transition">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-white/20 rounded-lg">
            <Sparkles size={20} className="text-white" />
          </div>
          <div>
            <h2 className="font-bold text-lg">{t.ask_ai}</h2>
            <p className="text-xs opacity-90">Powered by Gemini 2.5</p>
          </div>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6 bg-theme-main theme-transition">
        {messages.map((msg, idx) => (
          <div 
            key={idx} 
            className={`flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
          >
            <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
              msg.role === 'user' ? 'bg-theme-border text-theme-secondary' : 'bg-theme-accent-light text-theme-accent'
            } theme-transition`}>
              {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
            </div>
            <div className={`max-w-[80%] p-4 rounded-2xl text-sm leading-relaxed shadow-sm theme-transition ${
              msg.role === 'user' 
                ? 'bg-theme-accent text-white rounded-tr-none' 
                : 'bg-theme-card text-theme-primary border border-theme-card rounded-tl-none'
            }`}>
              {/* Basic Markdown parsing replacement for simplicity */}
              {msg.content.split('\n').map((line, i) => (
                <p key={i} className={line.trim() === '' ? 'h-2' : 'mb-1'}>{line}</p>
              ))}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex gap-4 animate-pulse">
            <div className="w-8 h-8 rounded-full bg-theme-accent-light text-theme-accent flex items-center justify-center flex-shrink-0">
              <Bot size={16} />
            </div>
            <div className="bg-theme-card text-theme-secondary p-4 rounded-2xl rounded-tl-none border border-theme-card shadow-sm flex gap-1 items-center">
              <span className="w-2 h-2 bg-theme-accent rounded-full animate-bounce"></span>
              <span className="w-2 h-2 bg-theme-accent rounded-full animate-bounce delay-100"></span>
              <span className="w-2 h-2 bg-theme-accent rounded-full animate-bounce delay-200"></span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Suggestions (Only show if few messages) */}
      {messages.length < 3 && (
        <div className="px-4 py-3 bg-theme-main border-t border-theme-border flex gap-2 overflow-x-auto no-scrollbar theme-transition">
          {suggestedQuestions.map((q, i) => (
            <button 
              key={i}
              onClick={() => { handleSend(q); }}
              className="whitespace-nowrap px-3 py-1.5 bg-theme-card border border-theme-border text-theme-accent hover:bg-theme-accent-light text-xs font-medium rounded-full transition-colors theme-transition cursor-pointer"
            >
              {q}
            </button>
          ))}
        </div>
      )}

      {/* Input Area */}
      <div className="p-4 bg-theme-card border-t border-theme-border theme-transition">
        <div className="flex items-center gap-2 bg-theme-main p-2 rounded-xl border border-theme-border focus-within:border-theme-accent focus-within:ring-1 focus-within:ring-theme-accent theme-transition">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={t.chat_input_placeholder}
            className="flex-1 bg-transparent border-none focus:outline-none focus:ring-0 text-theme-primary placeholder-theme-secondary text-sm px-2"
          />
          <button 
            onClick={() => handleSend()}
            disabled={!input.trim() || isLoading}
            className="p-2 bg-theme-accent text-white rounded-lg hover:bg-theme-accent-hover disabled:opacity-50 disabled:cursor-not-allowed transition-colors theme-transition cursor-pointer"
          >
            <Send size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default GeminiChat;

