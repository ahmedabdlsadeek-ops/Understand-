
import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage, StudyContext, Source, Flashcard } from '../types';
import { getGeminiResponse, generateSpeech, cleanText } from '../services/geminiService';

interface ChatInterfaceProps {
  context: StudyContext;
  onReset: () => void;
}

type RequestStatus = 'idle' | 'processing' | 'received' | 'error';

const ChatInterface: React.FC<ChatInterfaceProps> = ({ context, onReset }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [status, setStatus] = useState<RequestStatus>('idle');
  const [showSource, setShowSource] = useState(false);
  const [imgQuality, setImgQuality] = useState<"1K" | "2K" | "4K">("1K");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const greet = async () => {
      setIsTyping(true);
      const welcome = `أهلاً بك! أنا "ذاكرلي". لقد قمت بتحليل محتواك وجاهز لمساعدتك بالدردشة السريعة، توليد الصور التعليمية، أو النطق الصوتي. كيف أخدمك؟ 🎓`;
      setMessages([{ role: 'model', text: welcome, timestamp: new Date() }]);
      setIsTyping(false);
    };
    greet();
  }, [context]);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, isTyping]);

  const handleAction = async (type: 'chat' | 'flashcards' | 'summary' | 'image', customPrompt?: string) => {
    if (isTyping) return;

    const prompt = customPrompt || inputValue;
    if (!prompt.trim()) return;

    const userMsg: ChatMessage = { role: 'user', text: prompt, timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setIsTyping(true);
    setStatus('processing');

    try {
      const { text, sources, flashcards, imageUrl } = await getGeminiResponse(prompt, messages, context, type, imgQuality);
      
      setMessages(prev => [...prev, {
        role: 'model',
        text: cleanText(text),
        sources,
        flashcards,
        imageUrl,
        timestamp: new Date()
      }]);
      
      setStatus('received');
      // Reset status back to idle after a short delay
      setTimeout(() => setStatus('idle'), 3000);
      
    } catch (err: any) {
      setStatus('error');
      if (err.message === "AUTH_REQUIRED") {
        // @ts-ignore
        if (window.aistudio) window.aistudio.openSelectKey();
      } else {
        setMessages(prev => [...prev, {
          role: 'model',
          text: err.message || "حدث خطأ غير متوقع.",
          timestamp: new Date()
        }]);
      }
    } finally {
      setIsTyping(false);
    }
  };

  const playAudio = async (text: string) => {
    try {
      const base64 = await generateSpeech(text);
      if (base64) {
        alert("جاري تجهيز الصوت (تحتاج لمتصفح يدعم PCM الخام)...");
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="flex flex-col md:flex-row h-[calc(100vh-140px)] gap-4 animate-fade-in">
      {/* Side Panel */}
      <div className={`${showSource ? 'flex' : 'hidden'} md:flex flex-col w-full md:w-72 bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden`}>
        <div className="p-5 bg-indigo-600 text-white font-black flex items-center gap-2">
          <span>📚</span> المحتوى التعليمي
        </div>
        <div className="p-5 space-y-6 overflow-y-auto custom-scrollbar">
           <div className="space-y-2">
              <span className="text-[10px] font-black text-indigo-500 uppercase">إعدادات الصور</span>
              <div className="flex gap-1 bg-slate-100 p-1 rounded-xl">
                {["1K", "2K", "4K"].map(q => (
                  <button 
                    key={q}
                    onClick={() => setImgQuality(q as any)}
                    className={`flex-1 py-1.5 rounded-lg text-[10px] font-black transition-all ${imgQuality === q ? 'bg-indigo-600 text-white' : 'text-slate-500'}`}
                  >
                    {q}
                  </button>
                ))}
              </div>
           </div>

           <div className="space-y-3">
             <button onClick={() => handleAction('flashcards')} className="w-full p-3 bg-indigo-50 text-indigo-700 rounded-xl text-xs font-bold hover:bg-indigo-100 flex items-center gap-2">
               🗂️ بطاقات تعليمية
             </button>
             <button onClick={() => handleAction('summary')} className="w-full p-3 bg-violet-50 text-violet-700 rounded-xl text-xs font-bold hover:bg-violet-100 flex items-center gap-2">
               📝 ملخص ذكي
             </button>
             <button onClick={() => handleAction('image', 'صورة توضيحية للمفهوم')} className="w-full p-3 bg-emerald-50 text-emerald-700 rounded-xl text-xs font-bold hover:bg-emerald-100 flex items-center gap-2">
               🎨 توليد صورة
             </button>
           </div>
           
           <button onClick={onReset} className="w-full py-4 bg-red-50 text-red-600 rounded-2xl text-xs font-bold border border-red-100">
             تغيير المادة
           </button>
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden relative">
        {/* Status Bar */}
        <div className="px-6 py-3 border-b bg-white/80 backdrop-blur-md flex justify-between items-center sticky top-0 z-20">
          <div className="flex items-center gap-3">
            {status === 'idle' && (
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 bg-slate-300 rounded-full"></div>
                <span className="text-xs font-black text-slate-500 uppercase tracking-tighter">جاهز للاستقبال</span>
              </div>
            )}
            {status === 'processing' && (
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 bg-amber-500 rounded-full animate-pulse"></div>
                <span className="text-xs font-black text-amber-600 uppercase tracking-tighter">جاري جلب النتيجة...</span>
              </div>
            )}
            {status === 'received' && (
              <div className="flex items-center gap-2 animate-bounce">
                <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full"></div>
                <span className="text-xs font-black text-emerald-600 uppercase tracking-tighter">ظهرت النتيجة الآن ✅</span>
              </div>
            )}
            {status === 'error' && (
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 bg-red-500 rounded-full"></div>
                <span className="text-xs font-black text-red-600 uppercase tracking-tighter">فشلت المحاولة ❌</span>
              </div>
            )}
          </div>
          
          <button 
            onClick={() => setShowSource(!showSource)}
            className="md:hidden text-xs font-black text-indigo-600 bg-indigo-50 px-4 py-1.5 rounded-full"
          >
            {showSource ? 'إغفاء' : 'المادة'}
          </button>
        </div>

        <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-8 bg-slate-50/20 custom-scrollbar">
          {messages.map((msg, i) => (
            <div key={i} className={`flex ${msg.role === 'user' ? 'justify-start' : 'justify-end'}`}>
              <div className="max-w-[90%] space-y-2">
                <div className={`px-6 py-5 rounded-3xl text-lg leading-relaxed shadow-sm transition-all duration-500 ${msg.role === 'user' ? 'bg-indigo-600 text-white rounded-br-none' : 'bg-white text-slate-800 border-r-8 border-indigo-600 rounded-bl-none shadow-md'} ${i === messages.length - 1 && msg.role === 'model' ? 'scale-100 opacity-100' : ''}`}>
                  {msg.text}
                  
                  {msg.imageUrl && (
                    <div className="mt-4 rounded-2xl overflow-hidden shadow-lg border-2 border-slate-100">
                      <img src={msg.imageUrl} alt="Generated" className="w-full h-auto" />
                    </div>
                  )}

                  {msg.flashcards && (
                    <div className="mt-4 grid grid-cols-1 gap-3">
                      {msg.flashcards.map((c, idx) => (
                        <div key={idx} className="bg-slate-50 p-4 rounded-xl border border-indigo-100">
                          <div className="text-xs font-bold text-indigo-600">س: {c.question}</div>
                          <div className="text-sm mt-1">ج: {c.answer}</div>
                        </div>
                      ))}
                    </div>
                  )}

                  {msg.role === 'model' && (
                    <button 
                      onClick={() => playAudio(msg.text)}
                      className="mt-4 flex items-center gap-2 text-[10px] font-black text-indigo-500 hover:text-indigo-700 transition-colors"
                    >
                      <span className="p-1.5 bg-indigo-50 rounded-lg">🔊 استمع للإجابة</span>
                    </button>
                  )}
                </div>

                {msg.sources && msg.sources.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {msg.sources.map((s, idx) => (
                      <a key={idx} href={s.uri} target="_blank" className="text-[10px] font-bold bg-white text-emerald-600 px-3 py-1.5 rounded-full border border-emerald-100 shadow-sm hover:bg-emerald-50">
                        🌐 {s.title}
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
          {isTyping && (
            <div className="flex justify-end">
              <div className="bg-white px-6 py-4 rounded-3xl shadow-sm flex items-center gap-3 border border-slate-100">
                <div className="flex gap-1">
                  <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                  <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                  <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce"></div>
                </div>
                <span className="text-xs font-black text-indigo-500 italic">ذاكرلي يفكر الآن...</span>
              </div>
            </div>
          )}
        </div>

        <div className="p-5 border-t bg-white">
          <div className="flex gap-3">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleAction('chat')}
              placeholder="اكتب سؤالك هنا... سأخبرك فور ظهور النتيجة"
              className="flex-1 px-6 py-4 bg-slate-50 rounded-2xl border-2 border-slate-100 focus:border-indigo-600 outline-none font-bold text-lg transition-all"
            />
            <button
              onClick={() => handleAction('chat')}
              disabled={isTyping || !inputValue.trim()}
              className="bg-indigo-600 text-white px-6 rounded-2xl shadow-lg hover:bg-indigo-700 transition-all disabled:opacity-50 active:scale-95"
            >
              🚀
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatInterface;
