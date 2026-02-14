
import React, { useState } from 'react';
import Header from './components/Header';
import UploadSection from './components/UploadSection';
import ChatInterface from './components/ChatInterface';
import { StudyContext } from './types';

const App: React.FC = () => {
  const [studyContext, setStudyContext] = useState<StudyContext | null>(null);

  const handleContextReady = (context: StudyContext) => {
    setStudyContext(context);
  };

  const handleReset = () => {
    setStudyContext(null);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f8fafc] text-right" dir="rtl">
      <Header />
      
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 py-8 md:py-12">
        {!studyContext ? (
          <div className="space-y-12 animate-in fade-in slide-in-from-top-4 duration-700">
            <div className="text-center space-y-6">
              <div className="inline-block px-4 py-1.5 bg-indigo-50 text-indigo-600 rounded-full text-xs font-bold uppercase tracking-wider mb-2">
                مستقبلك يبدأ هنا 🎓
              </div>
              <h2 className="text-4xl md:text-6xl font-black text-slate-900 tracking-tight leading-tight">
                حول موادك إلى <br/>
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-violet-600">تجربة تعليمية ذكية</span>
              </h2>
              <p className="text-slate-500 text-lg max-w-2xl mx-auto font-medium leading-relaxed">
                لا تكتفِ بالقراءة فحسب.. ناقش ملفاتك، اسألها، واطلب منها تلخيص أصعب النقاط. ذاكرلي يحول أي محتوى إلى حوار تفاعلي.
              </p>
            </div>
            
            <div className="max-w-3xl mx-auto">
              <UploadSection onContextReady={handleContextReady} />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16">
              <div className="group bg-white p-8 rounded-3xl border border-slate-100 shadow-sm hover:shadow-xl hover:shadow-indigo-50 transition-all duration-300">
                <div className="w-14 h-14 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center mb-6 text-2xl group-hover:scale-110 transition-transform">📁</div>
                <h3 className="font-black text-slate-800 text-xl mb-3">تعدد المصادر</h3>
                <p className="text-sm text-slate-500 leading-relaxed font-medium">نحن ندعم كل شيء: PDF، فيديوهات يوتيوب، تسجيلات المحاضرات، أو حتى الملاحظات النصية البسيطة.</p>
              </div>
              <div className="group bg-white p-8 rounded-3xl border border-slate-100 shadow-sm hover:shadow-xl hover:shadow-indigo-50 transition-all duration-300">
                <div className="w-14 h-14 bg-violet-50 text-violet-600 rounded-2xl flex items-center justify-center mb-6 text-2xl group-hover:scale-110 transition-transform">🧠</div>
                <h3 className="font-black text-slate-800 text-xl mb-3">ذكاء فائق</h3>
                <p className="text-sm text-slate-500 leading-relaxed font-medium">بفضل تقنيات Gemini 3، يستطيع "ذاكرلي" ربط المعلومات المعقدة وتبسيطها بأسلوب مذهل.</p>
              </div>
              <div className="group bg-white p-8 rounded-3xl border border-slate-100 shadow-sm hover:shadow-xl hover:shadow-indigo-50 transition-all duration-300">
                <div className="w-14 h-14 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center mb-6 text-2xl group-hover:scale-110 transition-transform">⚡</div>
                <h3 className="font-black text-slate-800 text-xl mb-3">نتائج فورية</h3>
                <p className="text-sm text-slate-500 leading-relaxed font-medium">احصل على ملخصات دقيقة، إجابات للأسئلة، وتجهيز كامل للامتحانات في ثوانٍ معدودة.</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="animate-in zoom-in-95 duration-500">
            <ChatInterface context={studyContext} onReset={handleReset} />
          </div>
        )}
      </main>

      <footer className="py-8 text-center border-t border-slate-100 bg-white">
        <p className="text-slate-400 text-sm font-bold">ذاكرلي - شريكك في التفوق</p>
        <p className="text-slate-300 text-[10px] mt-1 tracking-widest uppercase">Powered by Gemini Pro AI Technology</p>
      </footer>
    </div>
  );
};

export default App;
