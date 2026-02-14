
import React, { useState, useEffect } from 'react';
import { ContentType, StudyContext } from '../types';

interface UploadSectionProps {
  onContextReady: (context: StudyContext) => void;
}

const STORAGE_KEY = 'zakerly_autosave_text';

const UploadSection: React.FC<UploadSectionProps> = ({ onContextReady }) => {
  const [activeTab, setActiveTab] = useState<ContentType>('pdf');
  const [textInput, setTextInput] = useState('');
  const [urlInput, setUrlInput] = useState('');
  const [loading, setLoading] = useState(false);

  // Load autosaved text on mount
  useEffect(() => {
    const savedText = localStorage.getItem(STORAGE_KEY);
    if (savedText) {
      setTextInput(savedText);
    }
  }, []);

  // Autosave text whenever it changes
  useEffect(() => {
    if (textInput) {
      localStorage.setItem(STORAGE_KEY, textInput);
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, [textInput]);

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const base64 = (reader.result as string).split(',')[1];
        resolve(base64);
      };
      reader.onerror = (error) => reject(error);
    });
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    try {
      const base64 = await fileToBase64(file);
      onContextReady({
        type: activeTab,
        content: base64,
        fileName: file.name,
        mimeType: file.type
      });
    } catch (err) {
      console.error(err);
      alert("فشل في قراءة الملف");
    } finally {
      setLoading(false);
    }
  };

  const handleTextSubmit = () => {
    if (!textInput.trim()) return;
    onContextReady({
      type: 'text',
      content: textInput,
    });
  };

  const handleClearText = () => {
    if (window.confirm('هل أنت متأكد من مسح النص بالكامل؟')) {
      setTextInput('');
      localStorage.removeItem(STORAGE_KEY);
    }
  };

  const handleUrlSubmit = () => {
    if (!urlInput.trim()) return;
    onContextReady({
      type: 'url',
      content: urlInput,
    });
  };

  const tabs: { id: ContentType; label: string; icon: string }[] = [
    { id: 'pdf', label: 'PDF', icon: '📄' },
    { id: 'video', label: 'فيديو', icon: '🎥' },
    { id: 'audio', label: 'صوت', icon: '🎙️' },
    { id: 'text', label: 'نص', icon: '✍️' },
    { id: 'url', label: 'رابط', icon: '🔗' },
  ];

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="flex border-b overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 min-w-[80px] py-4 px-2 text-sm font-semibold transition-colors flex flex-col items-center gap-1 ${
              activeTab === tab.id
                ? 'bg-indigo-50 text-indigo-700 border-b-2 border-indigo-600'
                : 'text-slate-500 hover:bg-slate-50'
            }`}
          >
            <span className="text-xl">{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </div>

      <div className="p-8">
        {['pdf', 'video', 'audio'].includes(activeTab) && (
          <div className="flex flex-col items-center justify-center border-2 border-dashed border-slate-300 rounded-xl p-10 hover:border-indigo-400 transition-colors bg-slate-50 cursor-pointer relative">
            <input
              type="file"
              accept={activeTab === 'pdf' ? '.pdf' : activeTab === 'video' ? 'video/*' : 'audio/*'}
              onChange={handleFileChange}
              className="absolute inset-0 opacity-0 cursor-pointer"
              disabled={loading}
            />
            {loading ? (
              <div className="flex flex-col items-center animate-pulse">
                <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mb-4"></div>
                <p className="text-slate-600 font-medium">جاري معالجة الملف...</p>
              </div>
            ) : (
              <>
                <div className="w-16 h-16 bg-white rounded-full shadow-sm flex items-center justify-center mb-4">
                  <svg className="w-8 h-8 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                  </svg>
                </div>
                <p className="text-lg font-bold text-slate-700 mb-1">اسحب ملف {tabs.find(t=>t.id===activeTab)?.label} هنا</p>
                <p className="text-slate-500 text-sm">أو اضغط لاختيار الملف من جهازك</p>
              </>
            )}
          </div>
        )}

        {activeTab === 'text' && (
          <div className="space-y-4">
            <div className="relative group">
              <div className="absolute top-3 left-3 z-10 flex gap-2">
                {textInput.length > 0 && (
                  <button
                    onClick={handleClearText}
                    className="bg-red-50 text-red-600 hover:bg-red-600 hover:text-white px-3 py-1 rounded-lg text-xs font-bold transition-all border border-red-100 shadow-sm"
                  >
                    مسح الكل 🗑️
                  </button>
                )}
              </div>
              <textarea
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                placeholder="الصق النص الذي تريد مذاكرته هنا... سيتم حفظ تقدمك تلقائياً."
                className="w-full h-64 p-6 pt-12 rounded-2xl border-2 border-slate-100 focus:border-indigo-600 focus:bg-white focus:ring-4 focus:ring-indigo-50 transition-all outline-none resize-none text-slate-700 font-medium leading-relaxed text-lg"
              />
              <div className="absolute bottom-4 left-4 bg-white/80 backdrop-blur px-3 py-1 rounded-full border border-slate-200 text-[10px] font-black text-slate-500">
                {textInput.length.toLocaleString()} حرف
              </div>
            </div>
            <button
              onClick={handleTextSubmit}
              disabled={!textInput.trim()}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-black py-4 rounded-2xl transition-all shadow-lg shadow-indigo-100 disabled:opacity-50 disabled:shadow-none active:scale-[0.98]"
            >
              ابدأ المذاكرة الآن 🚀
            </button>
          </div>
        )}

        {activeTab === 'url' && (
          <div className="space-y-4">
            <div className="relative">
              <input
                type="url"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="https://example.com/article"
                className="w-full p-4 pr-12 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-slate-700"
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400">🔗</span>
            </div>
            <button
              onClick={handleUrlSubmit}
              disabled={!urlInput.trim()}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl transition-colors disabled:opacity-50"
            >
              تحليل الرابط والمذاكرة
            </button>
            <p className="text-xs text-center text-slate-400">ملحوظة: سيقوم "ذاكرلي" بالبحث عن محتوى هذا الرابط باستخدام أدوات البحث المتقدمة.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default UploadSection;
