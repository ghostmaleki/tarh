
import React, { useState, useEffect } from 'react';
import Uploader from './components/Uploader';
import { generateFashionImage, editFashionImage } from './services/geminiService';

const App: React.FC = () => {
  const [modelImage, setModelImage] = useState<string | null>(null);
  const [shirtImage, setShirtImage] = useState<string | null>(null);
  const [pantsImage, setPantsImage] = useState<string | null>(null);

  const [modelText, setModelText] = useState('');
  const [shirtText, setShirtText] = useState('');
  const [pantsText, setPantsText] = useState('');
  const [generalText, setGeneralText] = useState('');
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [history, setHistory] = useState<string[]>([]);
  
  const [editInstruction, setEditInstruction] = useState('');
  const [editImage, setEditImage] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  
  const [error, setError] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    if (resultImage && !history.includes(resultImage)) {
      setHistory(prev => [resultImage, ...prev].slice(0, 5));
    }
  }, [resultImage]);

  const handleGenerate = async () => {
    if (isGenerating) return;
    setIsGenerating(true);
    setError(null);
    try {
      const generated = await generateFashionImage(
        modelImage,
        shirtImage,
        pantsImage,
        modelText,
        shirtText,
        pantsText,
        generalText
      );
      if (generated) {
        setResultImage(generated);
      } else {
        setError('مدل نتوانست تصویری تولید کند. لطفاً حجم عکس‌ها را کم کنید یا توضیحات را تغییر دهید.');
      }
    } catch (err: any) {
      console.error(err);
      setError('خطا در ارتباط با سرور. ممکن است حجم تصاویر بسیار زیاد باشد یا اینترنت ناپایدار باشد.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleEdit = async () => {
    if (!resultImage || !editInstruction || isEditing) return;
    setIsEditing(true);
    setError(null);
    try {
      const edited = await editFashionImage(resultImage, editInstruction, editImage);
      if (edited) {
        setResultImage(edited);
        setEditInstruction('');
        setEditImage(null);
      } else {
        setError('خطا در ویرایش هوشمند.');
      }
    } catch (err) {
      setError('خطای سیستمی در ویرایش رخ داد.');
    } finally {
      setIsEditing(false);
    }
  };

  const toggleFullscreen = () => setIsFullscreen(!isFullscreen);

  return (
    <div className="min-h-screen pb-20 px-4 pt-10 max-w-7xl mx-auto selection:bg-indigo-500/30">
      {/* Fullscreen Overlay */}
      {isFullscreen && resultImage && (
        <div 
          className="fixed inset-0 z-[100] bg-black/98 flex items-center justify-center p-4 backdrop-blur-xl animate-in fade-in duration-300"
          onClick={toggleFullscreen}
        >
          <button className="absolute top-8 right-8 text-white/50 hover:text-white text-4xl p-2 transition-all">
            <i className="fas fa-times"></i>
          </button>
          <img 
            src={resultImage} 
            alt="Full view" 
            className="max-w-full max-h-[90vh] object-contain shadow-[0_0_100px_rgba(79,70,229,0.3)] rounded-lg transition-transform"
          />
        </div>
      )}

      {/* Hero Section */}
      <header className="text-center mb-20 relative">
        <div className="absolute top-[-100px] left-1/2 -translate-x-1/2 w-[500px] h-[300px] bg-indigo-600/10 blur-[120px] rounded-full -z-10"></div>
        <h1 className="text-6xl font-black mb-6 tracking-tight gradient-text leading-tight">استودیو طراحی</h1>
        <p className="text-zinc-500 max-w-2xl mx-auto text-xl font-light leading-relaxed">
          با قدرت <span className="text-indigo-400 font-medium">Nano Banana</span> و تکنولوژی Gemini 2.5، 
          استایل‌های رویایی خود را با حفظ کامل هویت چهره خلق کنید.
        </p>
      </header>

      {/* Main Configuration Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
        <Uploader
          id="model"
          title="مدل / فرد"
          icon="fa-user-astronaut"
          image={modelImage}
          description={modelText}
          onImageChange={setModelImage}
          onDescriptionChange={setModelText}
        />
        <Uploader
          id="shirt"
          title="لباس بالا تنه"
          icon="fa-shirt"
          image={shirtImage}
          description={shirtText}
          onImageChange={setShirtImage}
          onDescriptionChange={setShirtText}
        />
        <Uploader
          id="pants"
          title="شلوار / دامن"
          icon="fa-socks"
          image={pantsImage}
          description={pantsText}
          onImageChange={setPantsImage}
          onDescriptionChange={setPantsText}
        />
      </div>

      {/* Creative Options */}
      <section className="glass-card p-10 rounded-[2.5rem] mb-16 border-white/5 shadow-2xl relative overflow-hidden group">
        <div className="flex items-center gap-4 mb-8">
          <div className="w-14 h-14 rounded-2xl bg-indigo-600/20 flex items-center justify-center text-indigo-400 shadow-inner">
            <i className="fas fa-wand-magic-sparkles text-2xl"></i>
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white">شخصی‌سازی نهایی</h2>
            <p className="text-zinc-500 text-sm">جزئیات محیط، نورپردازی و ژست را مشخص کنید</p>
          </div>
        </div>
        
        <textarea
          value={generalText}
          onChange={(e) => setGeneralText(e.target.value)}
          placeholder="مثلاً: لوکیشن در خیابان‌های پاریس باشد، نور ملایم عصرانه و کیفیت فوق‌العاده..."
          className="w-full bg-zinc-950/40 border border-zinc-800/50 rounded-2xl p-6 text-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/30 min-h-[140px] text-zinc-100 transition-all placeholder:text-zinc-700 hover:border-zinc-700"
        />

        <div className="mt-10 flex flex-col items-center">
          <button
            onClick={handleGenerate}
            disabled={isGenerating}
            className={`
              relative group px-20 py-6 rounded-2xl font-black text-2xl overflow-hidden transition-all
              ${isGenerating ? 'bg-zinc-800 text-zinc-500 cursor-wait' : 'bg-white text-black hover:scale-105 active:scale-95 shadow-[0_20px_50px_rgba(255,255,255,0.1)]'}
            `}
          >
            {isGenerating ? (
              <span className="flex items-center gap-4">
                <i className="fas fa-circle-notch fa-spin"></i>
                در حال رندر استایل...
              </span>
            ) : (
              <span className="flex items-center gap-4">
                <i className="fas fa-bolt"></i>
                تولید تصویر
              </span>
            )}
          </button>
          {error && (
            <div className="mt-6 flex items-center gap-3 bg-red-500/10 text-red-400 px-6 py-3 rounded-2xl border border-red-500/20 animate-bounce">
              <i className="fas fa-exclamation-triangle"></i>
              <span className="font-medium">{error}</span>
            </div>
          )}
        </div>
      </section>

      {/* Main Display Result */}
      {resultImage && (
        <div className="mt-32 space-y-20 animate-in fade-in slide-in-from-bottom-20 duration-1000">
          <div className="flex flex-col lg:flex-row gap-16 items-start justify-center">
            
            {/* Visual Canvas */}
            <div className="lg:w-3/5 w-full glass-card p-6 rounded-[3rem] border-white/5 shadow-2xl group/img">
               <div className="relative overflow-hidden rounded-[2rem] cursor-zoom-in" onClick={toggleFullscreen}>
                 <img 
                  src={resultImage} 
                  alt="Style Creation" 
                  className="w-full h-auto transition-all duration-700 group-hover/img:scale-[1.03] rounded-[2rem]"
                />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/img:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-[2px]">
                   <div className="bg-white text-black px-8 py-4 rounded-full font-bold flex items-center gap-3">
                     <i className="fas fa-expand-arrows-alt"></i>
                     مشاهده با جزئیات کامل
                   </div>
                </div>
               </div>
               
               <div className="mt-8 flex justify-between items-center px-6">
                 <div className="flex gap-4">
                   <button onClick={toggleFullscreen} className="p-4 rounded-full bg-zinc-900 text-zinc-400 hover:text-white transition-colors">
                     <i className="fas fa-expand"></i>
                   </button>
                   <a href={resultImage} download="nano-fashion-style.png" className="p-4 rounded-full bg-zinc-900 text-zinc-400 hover:text-white transition-colors">
                     <i className="fas fa-download"></i>
                   </a>
                 </div>
                 <div className="flex items-center gap-2 text-zinc-500 text-xs font-mono uppercase tracking-widest">
                   <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                   AI Generated Identity Protected
                 </div>
               </div>
            </div>

            {/* Advanced Edit Panel */}
            <div className="lg:w-2/5 w-full space-y-8">
              <div className="glass-card p-10 rounded-[3rem] border-violet-500/20 shadow-xl relative overflow-hidden">
                <div className="flex items-center gap-4 mb-8">
                  <div className="w-14 h-14 rounded-2xl bg-violet-600/20 flex items-center justify-center text-violet-400">
                    <i className="fas fa-adjust text-2xl"></i>
                  </div>
                  <h3 className="text-2xl font-bold">اصلاح هوشمند (Smart Edit)</h3>
                </div>
                
                <p className="text-zinc-500 mb-8 leading-relaxed">
                  تغییرات جزئی در نور، رنگ لباس یا پس‌زمینه را اینجا بنویسید. چهره مدل همواره ثابت می‌ماند.
                </p>

                {/* Edit Reference Zone */}
                <div className="mb-10 p-6 bg-zinc-900/50 rounded-3xl border border-white/5">
                  <div className="flex items-center gap-6">
                    <div className="relative group">
                      {editImage ? (
                        <div className="w-24 h-24 rounded-2xl overflow-hidden relative border-2 border-violet-500/50">
                          <img src={editImage} className="w-full h-full object-cover" alt="Ref" />
                          <button onClick={() => setEditImage(null)} className="absolute inset-0 bg-red-500/80 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                            <i className="fas fa-trash text-white"></i>
                          </button>
                        </div>
                      ) : (
                        <label className="w-24 h-24 rounded-2xl bg-zinc-950 flex flex-col items-center justify-center cursor-pointer border border-zinc-800 hover:border-violet-500/50 transition-all">
                          <i className="fas fa-image text-zinc-700 text-2xl"></i>
                          <span className="text-[10px] text-zinc-700 mt-1 uppercase">Reference</span>
                          <input type="file" accept="image/*" onChange={(e) => {
                             const file = e.target.files?.[0];
                             if (file) {
                               const reader = new FileReader();
                               reader.onloadend = () => setEditImage(reader.result as string);
                               reader.readAsDataURL(file);
                             }
                          }} className="hidden" />
                        </label>
                      )}
                    </div>
                    <div className="flex-1">
                      <span className="text-xs text-zinc-600 block mb-1">الگوبرداری از تصویر (اختیاری)</span>
                      <p className="text-[10px] text-zinc-700 leading-tight">اگر تصویر خاصی برای الهام‌بخشی رنگ یا متریال دارید اینجا اضافه کنید.</p>
                    </div>
                  </div>
                </div>

                <textarea
                  value={editInstruction}
                  onChange={(e) => setEditInstruction(e.target.value)}
                  placeholder="مثلاً: رنگ پیراهن را به بنفش تغییر بده..."
                  className="w-full bg-zinc-950 border border-zinc-900 rounded-2xl p-5 text-lg focus:outline-none focus:ring-2 focus:ring-violet-500/30 min-h-[120px] text-zinc-100 transition-all mb-8 placeholder:text-zinc-800"
                />

                <button
                  onClick={handleEdit}
                  disabled={isEditing || !editInstruction}
                  className={`
                    w-full py-5 rounded-2xl font-bold text-xl transition-all flex items-center justify-center gap-4
                    ${isEditing || !editInstruction ? 'bg-zinc-900 text-zinc-700' : 'bg-violet-600 hover:bg-violet-500 text-white shadow-xl shadow-violet-600/20'}
                  `}
                >
                  {isEditing ? <i className="fas fa-spinner fa-spin"></i> : <i className="fas fa-magic"></i>}
                  بروزرسانی استایل
                </button>
              </div>

              {/* History Preview */}
              {history.length > 1 && (
                <div className="p-6">
                  <h4 className="text-zinc-600 text-xs font-bold uppercase tracking-widest mb-6">نتایج قبلی</h4>
                  <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
                    {history.slice(1).map((img, idx) => (
                      <img 
                        key={idx} 
                        src={img} 
                        onClick={() => setResultImage(img)}
                        className="w-20 h-28 rounded-xl object-cover grayscale hover:grayscale-0 cursor-pointer transition-all border border-white/5 opacity-50 hover:opacity-100" 
                        alt="history"
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      
      <footer className="mt-40 pt-10 border-t border-white/5 text-center">
        <div className="inline-flex items-center gap-3 bg-zinc-900/50 px-6 py-2 rounded-full border border-white/5 text-zinc-600 text-[10px] tracking-widest uppercase">
          <i className="fas fa-shield-halved text-indigo-500"></i>
          Nano Banana &bull; Biometric Identity Secured &bull; Gemini 2.5
        </div>
      </footer>
    </div>
  );
};

export default App;
