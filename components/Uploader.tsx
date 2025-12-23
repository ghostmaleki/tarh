
import React from 'react';

interface UploaderProps {
  id: string;
  title: string;
  icon: string;
  image: string | null;
  description: string;
  onImageChange: (base64: string | null) => void;
  onDescriptionChange: (text: string) => void;
}

const Uploader: React.FC<UploaderProps> = ({
  id,
  title,
  icon,
  image,
  description,
  onImageChange,
  onDescriptionChange
}) => {
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onImageChange(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="glass-card p-6 rounded-2xl flex flex-col gap-4 border border-zinc-800 transition-all hover:border-indigo-500/50">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-indigo-500/20 flex items-center justify-center text-indigo-400">
          <i className={`fas ${icon} text-lg`}></i>
        </div>
        <h3 className="text-lg font-bold text-zinc-100">{title}</h3>
      </div>

      <div 
        className={`relative aspect-[3/4] rounded-xl border-2 border-dashed overflow-hidden group transition-colors ${
          image ? 'border-transparent' : 'border-zinc-700 hover:border-zinc-500'
        }`}
      >
        {image ? (
          <>
            <img src={image} className="w-full h-full object-cover" alt={title} />
            <button 
              onClick={() => onImageChange(null)}
              className="absolute top-2 left-2 w-8 h-8 rounded-full bg-red-500/80 text-white flex items-center justify-center hover:bg-red-600 transition-colors"
            >
              <i className="fas fa-times"></i>
            </button>
          </>
        ) : (
          <label className="absolute inset-0 flex flex-col items-center justify-center cursor-pointer p-4 text-center">
            <i className="fas fa-cloud-upload-alt text-3xl text-zinc-500 mb-2 group-hover:scale-110 transition-transform"></i>
            <span className="text-sm text-zinc-400 font-light">
              تصویر را اینجا بکشید یا کلیک کنید
            </span>
            <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
          </label>
        )}
      </div>

      <div className="space-y-2">
        <label className="text-xs text-zinc-400 font-bold uppercase tracking-wider">توضیحات و جزئیات</label>
        <textarea
          value={description}
          onChange={(e) => onDescriptionChange(e.target.value)}
          placeholder={`توضیحات`}
          className="w-full bg-zinc-900 border border-zinc-800 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/40 min-h-[80px] text-zinc-200 resize-none transition-all"
        />
      </div>
    </div>
  );
};

export default Uploader;
