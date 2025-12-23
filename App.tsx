
import React, { useState, useEffect } from 'react';
import Uploader from './components/Uploader';
import { generateFashionImage, editFashionImage } from './services/geminiService';

const App: React.FC = () => {
  const [modelImage, setModelImage] = useState<string | null>(null);
  const [shirtImage, setShirtImage] = useState<string | null>(null);
  const [pantsImage, setPantsImage] = useState<string | null>(null);

  const [texts, setTexts] = useState({ model: '', shirt: '', pants: '', general: '' });
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<string[]>(() => {
    const saved = localStorage.getItem('nano_history');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('nano_history', JSON.stringify(history));
  }, [history]);

  const handleAction = async (type: 'generate' | 'edit', extra?: string) => {
    if (isProcessing) return;
    setIsProcessing(true);
    setError(null);
    try {
      let output: string | null = null;
      if (type === 'generate') {
        output = await generateFashionImage(modelImage, shirtImage, pantsImage, texts.model, texts.shirt, texts.pants, texts.general);
      } else if (result && extra) {
        output = await editFashionImage(result, extra);
      }

      if (output) {
        setResult(output);
        setHistory(prev => [output, ...prev].slice(0, 10));
      }
    } catch (err) {
      setError('خطایی رخ داد. لطفاً حجم تصاویر را کم کرده و دوباره تلاش کنید.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen p-4 md:p-8 max-w-7xl mx-auto">
      {/* Header */}
      <nav className="flex justify-between items-center mb-16">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-violet-600 flex items-center justify-center font-black text-white italic">N</div>
          <span className="font-black text-xl tracking-tighter uppercase">Studio Nano</span>
        </div>
        <div className="hidden md:flex gap-6 text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-500">
          <span>AI Engine: Gemini 2.5 Flash</span>
          <span>Status: Production Ready</span>
        </div>
      </nav>

      <header className="text-center mb-20">
        <h1 className="text-5xl md:text-7xl font-black mb-6 premium-gradient">خلق استایل بی‌پایان</h1>
        <p className="text-zinc-500 max-w-xl mx-auto text-sm md:text-base leading-relaxed">
          تصاویر خود را آپلود کنید و اجازه دهید هوش مصنوعی با حفظ <span className="text-white">هویت چهره</span>، لباس‌ها را برای شما ترکیب و مدلینگ کند.
        </p>
      </header>

      {/* Main Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        <Uploader id="model" title="مدل اصلی" icon="fa-user" image={modelImage} description={texts.model} onImageChange={setModelImage} onDescriptionChange={(v) => setTexts(t => ({...t, model: v}))} />
        <Uploader id="shirt" title="پوشاک بالا" icon="fa-tshirt" image={shirtImage} description={texts.shirt} onImageChange={setShirtImage} onDescriptionChange={(v) => setTexts(t => ({...t, shirt: v}))} />
        <Uploader id="pants" title="پوشاک پایین" icon="fa-socks" image={pantsImage} description={texts.pants} onImageChange={setPantsImage} onDescriptionChange={(v) => setTexts(t => ({...t, pants: v}))} />
      </div>

      {/* Control Panel */}
      <div className="glass p-8 rounded-[2rem] border-white/5 mb-16">
        <div className="flex flex-col md:flex-row gap-6 items-end">
          <div className="flex-1 w-full space-y-3">
            <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">محیط و اتمسفر تصویر نهایی</label>
            <textarea
              value={texts.general}
              onChange={(e) => setTexts(t => ({...t, general: e.target.value}))}
              placeholder="مثال: نورپردازی استودیویی، پس‌زمینه سفید، کیفیت 8K..."
              className="w-full bg-black/40 border border-zinc-800 rounded-2xl p-4 text-sm focus:outline-none focus:ring-1 focus:ring-violet-500 min-h-[100px] text-white"
            />
          </div>
          <button
            onClick={() => handleAction('generate')}
            disabled={isProcessing}
            className={`glow-button h-[100px] px-10 rounded-2xl font-black text-lg flex items-center gap-3 ${isProcessing ? 'bg-zinc-800 text-zinc-500' : 'bg-white text-black'}`}
          >
            {isProcessing ? <i className="fas fa-spinner fa-spin"></i> : <i className="fas fa-wand-magic-sparkles"></i>}
            تولید استایل
          </button>
        </div>
        {error && <p className="text-red-400 text-xs mt-4"><i className="fas fa-info-circle ml-2"></i>{error}</p>}
      </div>

      {/* Result Section */}
      {result && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 animate-in fade-in slide-in-from-bottom-10 duration-700 mb-20">
          <div className="relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-violet-600 to-indigo-600 rounded-[2.5rem] blur opacity-25 group-hover:opacity-50 transition duration-1000"></div>
            <div className="relative glass p-2 rounded-[2.5rem] overflow-hidden">
              <img src={result} className="w-full h-auto rounded-[2rem]" alt="Result" />
              <div className="absolute bottom-6 right-6 flex gap-2">
                <a href={result} download="style.png" className="w-12 h-12 rounded-full bg-white/10 backdrop-blur-xl flex items-center justify-center text-white hover:bg-white hover:text-black transition-all">
                  <i className="fas fa-download"></i>
                </a>
              </div>
            </div>
          </div>

          <div className="space-y-8 py-4">
            <div className="glass p-8 rounded-[2rem]">
              <h3 className="text-xl font-bold mb-4">ویرایش هوشمند</h3>
              <p className="text-zinc-500 text-xs mb-6">آیا نیاز به تغییر کوچکی دارید؟ اینجا بنویسید (مثلاً: رنگ تیشرت رو قرمز کن)</p>
              <div className="flex flex-col gap-4">
                <input 
                  type="text" 
                  placeholder="دستور ویرایش..." 
                  className="bg-black/40 border border-zinc-800 rounded-xl p-4 text-sm focus:outline-none focus:ring-1 focus:ring-violet-500"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleAction('edit', (e.target as HTMLInputElement).value);
                  }}
                />
                <p className="text-[10px] text-zinc-600 uppercase">Press Enter to Apply Smart Edit</p>
              </div>
            </div>

            {history.length > 1 && (
              <div className="space-y-4">
                <h4 className="text-[10px] font-bold text-zinc-500 uppercase tracking-[0.3em]">Recent Styles</h4>
                <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
                  {history.slice(1).map((img, i) => (
                    <img key={i} src={img} onClick={() => setResult(img)} className="w-20 h-24 rounded-xl object-cover cursor-pointer border border-zinc-800 hover:border-violet-500 transition-all opacity-60 hover:opacity-100" />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <footer className="mt-32 border-t border-zinc-900 pt-12 pb-20 text-center">
        <p className="text-zinc-600 text-[10px] uppercase tracking-[0.5em]">Studio Nano &copy; 2024 • Powered by Gemini AI</p>
      </footer>
    </div>
  );
};

export default App;
