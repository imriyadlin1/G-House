import React, { useState, useRef, useEffect } from 'react';
import { 
  Sparkles, 
  Send, 
  X, 
  Bot, 
  User, 
  RotateCcw, 
  AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ChatMessage, AppSettings } from '../types';

interface ChatbotProps {
  onClose: () => void;
  appSettings: AppSettings | null;
}

export default function Chatbot({
  onClose,
  appSettings
}: ChatbotProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const scrollRef = useRef<HTMLDivElement>(null);

  // Initialize with dynamic welcome message from firestore appSettings
  useEffect(() => {
    const welcome = appSettings?.welcome_message || 'שלום! אני עוזר ה-AI של G-House. כיצד אוכל לסייע בניהול הבית היום?';
    setMessages([
      {
        role: 'model',
        text: welcome,
        timestamp: new Date().toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit' })
      }
    ]);
  }, [appSettings]);

  // Scroll to bottom on updates
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isGenerating]);

  // Reset chat
  const handleReset = () => {
    const welcome = appSettings?.welcome_message || 'שלום! קרא לי בהודעה החדשה כדי להתחיל!';
    setMessages([
      {
        role: 'model',
        text: welcome,
        timestamp: new Date().toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit' })
      }
    ]);
    setErrorMessage('');
  };

  // Submit message
  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isGenerating) return;

    const userText = inputText.trim();
    setInputText('');
    setErrorMessage('');

    // Append user message
    const userMsg: ChatMessage = {
      role: 'user',
      text: userText,
      timestamp: new Date().toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit' })
    };

    const updatedHistory = [...messages, userMsg];
    setMessages(updatedHistory);
    setIsGenerating(true);

    try {
      // Post to secure proxy backend
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          history: updatedHistory.map(m => ({ role: m.role, text: m.text })),
          system_instruction: appSettings?.prompt_instruction || '',
          model_name: appSettings?.model_name || 'gemini-3.5-flash'
        })
      });

      if (!res.ok) {
        throw new Error('התקבלה שגיאה מהשרת המקשר ל-Gemini API');
      }

      const resData = await res.json();
      if (resData.reply) {
        setMessages(prev => [
          ...prev,
          {
            role: 'model',
            text: resData.reply,
            timestamp: new Date().toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit' })
          }
        ]);
      } else {
        throw new Error('התקבל מענה ריק ממערכת ה-AI');
      }
    } catch (err: any) {
      console.error(err);
      setErrorMessage('מצטער, חלה תקלה בפנייה לרשת ה-AI. אנא נסה שנית.');
    } finally {
      setIsGenerating(false);
    }
  };

  // Preset quick questions suitable for a smart household
  const quickPrompts = [
    'תן לי רעיונות למתכון זריז לארוחת ערב משפחתית',
    'איך לטפל בעציץ המונסטרה שלי כשהעלים מצהיבים?',
    'תן לי טיפים לחיסכון בהוצאות הסופרמרקט החודשיות',
    'כיצד לחלק מטלות ביתיות בין הילדים בצורה הוגנת?'
  ];

  return (
    <div 
      className="fixed inset-y-0 left-0 md:left-4 md:top-4 md:bottom-4 z-[90] w-full max-w-md bg-white border-r md:border border-[#CAC4D0] md:rounded-[32px] shadow-2xl flex flex-col justify-between overflow-hidden"
      dir="rtl"
    >
      {/* Drawer Header */}
      <div className="bg-gradient-to-l from-[#F3EDF7] to-white px-5 py-4 border-b border-[#CAC4D0]/30 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#6750A4] text-white flex items-center justify-center shadow-md">
            <Sparkles className="w-5 h-5 text-amber-300 animate-pulse" />
          </div>
          <div>
            <h3 className="text-base font-black text-[#1D1B20] tracking-tight">
              <span>עוזר בינה מלאכותית</span>
            </h3>
            <p className="text-[10px] text-[#49454F] font-bold">מנוע {appSettings?.model_name || 'gemini-3.5-flash'} משולב</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Reset thread */}
          <button
            id="chat-reset-btn"
            onClick={handleReset}
            className="p-1.5 rounded-full hover:bg-[#F3EDF7] text-[#49454F] cursor-pointer transition-colors"
            title="נקה שיחה"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          
          {/* Close */}
          <button
            id="chat-close-btn"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-[#F3EDF7] text-[#49454F] cursor-pointer transition-colors"
            title="סגור צ׳אט"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Messages Thread Container */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-5 py-4 space-y-4 bg-slate-50/50"
      >
        {messages.map((msg, index) => {
          const isModel = msg.role === 'model';
          return (
            <div 
              key={index} 
              className={`flex items-start gap-2.5 ${isModel ? 'justify-start' : 'justify-end'}`}
            >
              {/* Profile indicator */}
              {isModel && (
                <div className="w-7 h-7 rounded-full bg-[#6750A4] text-white flex items-center justify-center shrink-0">
                  <Bot className="w-4 h-4" />
                </div>
              )}

              <div className="max-w-[80%] flex flex-col">
                <div className={`px-4 py-3 rounded-[24px] text-sm leading-relaxed ${
                  isModel 
                    ? 'bg-white border border-[#CAC4D0]/30 text-[#1D1B20] rounded-tr-none' 
                    : 'bg-[#6750A4] text-white text-right rounded-tl-none shadow-sm'
                }`}>
                  <p className="whitespace-pre-wrap">{msg.text}</p>
                </div>
                <span className={`text-[9px] text-[#49454F]/70 font-mono mt-1 ${isModel ? 'text-right' : 'text-left'}`}>
                  {msg.timestamp}
                </span>
              </div>

              {!isModel && (
                <div className="w-7 h-7 rounded-full bg-[#EADDFF] text-[#21005D] flex items-center justify-center shrink-0">
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
          );
        })}

        {/* Typing placeholder */}
        {isGenerating && (
          <div className="flex items-start gap-2.5 justify-start">
            <div className="w-7 h-7 rounded-full bg-[#6750A4] text-white flex items-center justify-center shrink-0 animate-bounce">
              <Bot className="w-4 h-4" />
            </div>
            <div className="bg-white border border-[#CAC4D0]/20 px-4 py-3 rounded-2xl rounded-tr-none text-xs text-[#49454F] font-bold flex items-center gap-1.5 shadow-sm">
              <span className="w-2 h-2 rounded-full bg-[#6750A4] animate-[bounce_1s_infinite_100ms]" />
              <span className="w-2 h-2 rounded-full bg-[#6750A4] animate-[bounce_1s_infinite_200ms]" />
              <span className="w-2 h-2 rounded-full bg-[#6750A4] animate-[bounce_1s_infinite_300ms]" />
              <span>G-House מעבד תשובה...</span>
            </div>
          </div>
        )}

        {/* Error Notification */}
        {errorMessage && (
          <div className="p-3 rounded-2xl bg-red-50 border border-red-200 text-[#B3261E] text-xs font-bold font-sans flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}
      </div>

      {/* Suggested quick inputs */}
      <AnimatePresence>
        {messages.length === 1 && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="px-5 py-3 border-t border-[#CAC4D0]/20 bg-white"
          >
            <p className="text-[10px] font-bold text-gray-400 mb-2">שאלות מומלצות לעוזר הבית:</p>
            <div className="flex flex-col gap-1.5">
              {quickPrompts.map((pText, i) => (
                <button
                  id={`quick-ai-prompt-${i}`}
                  key={i}
                  type="button"
                  onClick={() => setInputText(pText)}
                  className="w-full text-right text-xs bg-slate-50 hover:bg-[#EADDFF] hover:text-[#21005D] p-2 rounded-xl border border-[#CAC4D0]/30 text-gray-700 transition-all truncate font-medium block cursor-pointer"
                >
                  🌱 {pText}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Chat Send Form */}
      <div className="p-4 border-t border-[#CAC4D0]/30 bg-white">
        <form onSubmit={handleSend} className="flex items-center gap-2">
          <input 
            id="chat-input-field"
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="רשמו הודעה לעוזר ה-AI של G-House..."
            className="flex-1 text-xs px-4 py-3 rounded-full border border-[#CAC4D0] focus:outline-none focus:ring-2 focus:ring-[#6750A4]/20 focus:border-[#6750A4] bg-white text-[#1D1B20]"
            required
            disabled={isGenerating}
          />
          <button
            id="chat-send-btn"
            type="submit"
            disabled={isGenerating || !inputText.trim()}
            className="w-10 h-10 rounded-full bg-[#6750A4] text-white flex items-center justify-center hover:bg-[#4F378B] shadow-md transition-all cursor-pointer disabled:opacity-40 disabled:hover:bg-[#6750A4] shrink-0"
          >
            <Send className="w-4 h-4 rotate-180" />
          </button>
        </form>
      </div>
    </div>
  );
}
