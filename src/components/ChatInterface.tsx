import React, { useState, useRef, useEffect } from 'react';
import { Message, UserProfile } from '../types';
import { Send, User, Bot, Loader2, Smile, Frown, Meh } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

interface Props {
  messages: Message[];
  onSendMessage: (text: string) => void;
  isLoading: boolean;
  onMoodChange: (mood: string) => void;
  profile: UserProfile;
}

export const ChatInterface: React.FC<Props> = ({ messages, onSendMessage, isLoading, onMoodChange, profile }) => {
  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isLoading) {
      onSendMessage(input);
      setInput('');
    }
  };

  const moods = [
    { icon: Smile, label: 'Happy', color: 'text-green-500' },
    { icon: Meh, label: 'Neutral', color: 'text-gray-500' },
    { icon: Frown, label: 'Stressed', color: 'text-orange-500' },
  ];

  return (
    <div className="flex flex-col h-full bg-white rounded-[32px] shadow-sm border border-[#e5e5df] overflow-hidden">
      {/* Header */}
      <div className="px-8 py-6 border-bottom border-[#f0f0eb] flex justify-between items-center bg-[#fcfcf9]">
        <div>
          <h2 className="serif text-2xl">Aura</h2>
          <p className="text-xs text-gray-400 font-medium uppercase tracking-widest">Your Companion</p>
        </div>
        <div className="flex gap-4">
          {moods.map(({ icon: Icon, label, color }) => (
            <button
              key={label}
              onClick={() => onMoodChange(label)}
              className={cn(
                "p-2 rounded-full transition-all hover:bg-gray-100",
                profile.emotionalState === label ? "bg-gray-100 ring-1 ring-[#5A5A40]/20" : "opacity-40"
              )}
              title={`I'm feeling ${label}`}
            >
              <Icon className={cn("w-5 h-5", color)} />
            </button>
          ))}
        </div>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-8 space-y-6">
        <AnimatePresence initial={false}>
          {messages.map((msg, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={cn(
                "flex gap-4 max-w-[85%]",
                msg.role === 'user' ? "ml-auto flex-row-reverse" : "mr-auto"
              )}
            >
              <div className={cn(
                "w-8 h-8 rounded-full flex items-center justify-center shrink-0",
                msg.role === 'user' ? "bg-[#5A5A40]" : "bg-[#f0f0eb]"
              )}>
                {msg.role === 'user' ? <User className="w-4 h-4 text-white" /> : <Bot className="w-4 h-4 text-[#5A5A40]" />}
              </div>
              <div className={cn(
                "p-4 rounded-2xl text-sm leading-relaxed",
                msg.role === 'user' 
                  ? "bg-[#5A5A40] text-white rounded-tr-none" 
                  : "bg-[#f5f5f0] text-[#1a1a1a] rounded-tl-none"
              )}>
                <div className="markdown-body">
                  <ReactMarkdown>{msg.text}</ReactMarkdown>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        {isLoading && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-4">
            <div className="w-8 h-8 rounded-full bg-[#f0f0eb] flex items-center justify-center">
              <Loader2 className="w-4 h-4 text-[#5A5A40] animate-spin" />
            </div>
            <div className="bg-[#f5f5f0] p-4 rounded-2xl rounded-tl-none">
              <div className="flex gap-1">
                <span className="w-1.5 h-1.5 bg-gray-300 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-1.5 h-1.5 bg-gray-300 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-1.5 h-1.5 bg-gray-300 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          </motion.div>
        )}
      </div>

      {/* Input */}
      <form onSubmit={handleSubmit} className="p-6 bg-[#fcfcf9] border-t border-[#f0f0eb]">
        <div className="relative">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask Aura anything..."
            className="w-full pl-6 pr-14 py-4 rounded-2xl bg-white border border-[#e5e5df] focus:ring-2 focus:ring-[#5A5A40]/20 focus:border-[#5A5A40] outline-none transition-all"
          />
          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-3 bg-[#5A5A40] text-white rounded-xl hover:bg-[#4a4a35] transition-colors disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </form>
    </div>
  );
};
