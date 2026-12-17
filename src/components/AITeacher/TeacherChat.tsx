import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Sparkles, Volume2, Loader2, RefreshCw } from 'lucide-react';
import { Language, TeacherChatMessage } from '../../types/teacher';
import { speakWord } from '../../utils/speech';
import { safeParseResponse } from '../../utils/safeFetch';

interface TeacherChatProps {
  language: Language;
  stageId: number;
}

export const TeacherChat: React.FC<TeacherChatProps> = ({ language, stageId }) => {
  const [messages, setMessages] = useState<TeacherChatMessage[]>([
    {
      id: 'init_welcome',
      role: 'teacher',
      text: `Salom! Men sizning do‘stona ${language.name} o‘qituvchingizman. Siz bu tilni 0 dan o‘rganyapsiz va men har bir qadamingizda yordam beraman. Menga istalgan savolingizni bering yoki o‘rgangan so‘zlaringizdan gap tuzib yozing, agar xato bo‘lsa, erinmasdan tushuntirib beraman! 😊`,
      timestamp: Date.now(),
    },
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend || inputMessage).trim();
    if (!text || isLoading) return;

    const userMsg: TeacherChatMessage = {
      id: `user_${Date.now()}`,
      role: 'user',
      text,
      timestamp: Date.now(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputMessage('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/teacher/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          languageId: language.id,
          languageName: language.name,
          stageId,
          messages: messages.map((m) => ({
            role: m.role === 'teacher' ? 'model' : 'user',
            text: m.text,
          })),
          userMessage: text,
        }),
      });

      const parsed = await safeParseResponse(response);
      if (!parsed.ok || !parsed.data) throw new Error(parsed.error || 'Chat javob bermadi');
      const data = parsed.data;

      const teacherMsg: TeacherChatMessage = {
        id: `teacher_${Date.now()}`,
        role: 'teacher',
        text: data.reply || 'Juda yaxshi! O‘rganishda davom etamiz.',
        timestamp: Date.now(),
      };

      setMessages((prev) => [...prev, teacherMsg]);
    } catch (err: any) {
      console.warn('Teacher chat request error:', err);
      const fallbackMsg: TeacherChatMessage = {
        id: `teacher_fallback_${Date.now()}`,
        role: 'teacher',
        text: `Barakalla! "${text}" bo‘yicha yaxshi harakat qildingiz. Til o‘rganishda yangi so‘zlarni ko‘proq takrorlash va xatolardan qo‘rqmaslik juda muhim. Sizga yana nimalarni tushuntirib beray?`,
        timestamp: Date.now(),
      };
      setMessages((prev) => [...prev, fallbackMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const quickPrompts = [
    `Menga yana 3 ta yangi oddiy so‘z o‘rgat`,
    `Oddiy salomlashish dialogini mashq qilaylik`,
    `Talaffuz bo‘yicha maslahat ber`,
    `Mening yozgan gaplarimdagi xatolarni tekshir`,
  ];

  return (
    <div className="flex flex-col h-[520px] rounded-2xl bg-[#181818] border border-[#2b2b2b] overflow-hidden">
      {/* Chat Top Banner */}
      <div className="px-4 py-3 bg-[#1e1e1e] border-b border-[#2b2b2b] flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 flex items-center justify-center">
            <Bot className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-semibold text-white flex items-center gap-1.5">
              <span>{language.name} O‘qituvchisi</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            </h4>
            <p className="text-[10px] text-neutral-400 font-mono">
              {stageId}-bosqich doirasida suhbat
            </p>
          </div>
        </div>

        <button
          onClick={() =>
            setMessages([
              {
                id: 'reset',
                role: 'teacher',
                text: `Suhbat yangilandi! Siz bilan yana qanday qiziqarli so‘zlarni o‘rganamiz? 😊`,
                timestamp: Date.now(),
              },
            ])
          }
          title="Suhbatni tozalash"
          className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-[#282828] transition-colors"
        >
          <RefreshCw className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3.5 scrollbar-thin scrollbar-thumb-[#333]">
        {messages.map((msg) => {
          const isTeacher = msg.role === 'teacher';

          return (
            <div
              key={msg.id}
              className={`flex items-start gap-2.5 ${isTeacher ? 'justify-start' : 'justify-end'}`}
            >
              {isTeacher && (
                <div className="w-7 h-7 rounded-lg bg-indigo-600/20 text-indigo-400 border border-indigo-500/20 flex items-center justify-center shrink-0 mt-0.5">
                  <Bot className="w-3.5 h-3.5" />
                </div>
              )}

              <div
                className={`max-w-[85%] rounded-2xl p-3.5 text-xs md:text-sm leading-relaxed space-y-1 ${
                  isTeacher
                    ? 'bg-[#222222] border border-[#2e2e2e] text-neutral-200 shadow-sm'
                    : 'bg-indigo-600 text-white rounded-tr-none'
                }`}
              >
                <div className="whitespace-pre-wrap">{msg.text}</div>

                {/* Optional Speech Button for Teacher replies */}
                {isTeacher && (
                  <div className="pt-1.5 flex items-center justify-end">
                    <button
                      onClick={() => speakWord(msg.text, language.speechLang)}
                      title="Matnni eshitish"
                      className="inline-flex items-center gap-1 text-[10px] text-neutral-400 hover:text-indigo-300 transition-colors"
                    >
                      <Volume2 className="w-3 h-3" />
                      <span>Eshitish</span>
                    </button>
                  </div>
                )}
              </div>

              {!isTeacher && (
                <div className="w-7 h-7 rounded-lg bg-[#2e2e2e] text-neutral-300 flex items-center justify-center shrink-0 mt-0.5">
                  <User className="w-3.5 h-3.5" />
                </div>
              )}
            </div>
          );
        })}

        {isLoading && (
          <div className="flex items-center gap-2 text-xs text-neutral-400 p-2">
            <Loader2 className="w-4 h-4 animate-spin text-indigo-400" />
            <span>O‘qituvchi javob yozmoqda...</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Quick Prompts */}
      <div className="px-3 py-2 bg-[#1a1a1a] border-t border-[#262626] overflow-x-auto scrollbar-none">
        <div className="flex items-center gap-1.5 min-w-max">
          <Sparkles className="w-3 h-3 text-indigo-400 shrink-0 mr-1" />
          {quickPrompts.map((prompt, i) => (
            <button
              key={i}
              onClick={() => handleSendMessage(prompt)}
              className="px-2.5 py-1 rounded-lg bg-[#242424] hover:bg-indigo-600/20 hover:border-indigo-500/40 border border-[#2e2e2e] text-[11px] text-neutral-300 hover:text-indigo-300 transition-colors whitespace-nowrap"
            >
              {prompt}
            </button>
          ))}
        </div>
      </div>

      {/* Input Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSendMessage();
        }}
        className="p-3 bg-[#1c1c1c] border-t border-[#2b2b2b] flex items-center gap-2"
      >
        <input
          type="text"
          value={inputMessage}
          onChange={(e) => setInputMessage(e.target.value)}
          placeholder={`${language.name}da gap yozing yoki o‘zbekcha savol bering...`}
          className="flex-1 bg-[#141414] border border-[#2c2c2c] rounded-xl px-3.5 py-2 text-xs md:text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-indigo-500/60 transition-colors"
        />

        <button
          type="submit"
          disabled={!inputMessage.trim() || isLoading}
          className="p-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:bg-[#262626] text-white disabled:text-neutral-500 transition-colors shrink-0 shadow-sm"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};
