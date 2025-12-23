
import React, { useState } from 'react';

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
  const [isDragging, setIsDragging] = useState(false);

  const processFile = (file: File) => {
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onloadend = () => onImageChange(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files?.[0]) processFile(e.dataTransfer.files[0]);
  };

  return (
    <div 
      className={`glass p-5 rounded-3xl flex flex-col gap-4 border transition-all duration-300 ${
        isDragging ? 'border-violet-500 bg-violet-500/5' : 'border-white/5'
      }`}
      onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
    >
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-violet-500/10 flex items-center justify-center text-violet-400">
          <i className={`fas ${icon}`}></i>
        </div>
        <h3 className="text-sm font-bold uppercase tracking-wider">{title}</h3>
      </div>

      <div className="relative aspect-[4/5] rounded-2xl overflow-hidden bg-black/40 border border-zinc-800/50 group">
        {image ? (
          <>
            <img src={image} className="w-full h-full object-cover" alt={title} />
            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-sm">
              <button 
                onClick={() => onImageChange(null)}
                className="w-10 h-10 rounded-full bg-red-500 text-white flex items-center justify-center hover:scale-110 transition-transform"
              >
                <i className="fas fa-trash-alt"></i>
              </button>
            </div>
          </>
        ) : (
          <label className="absolute inset-0 flex flex-col items-center justify-center cursor-pointer p-4 text-center">
            <i className={`fas fa-cloud-upload-alt text-3xl mb-3 ${isDragging ? 'text-violet-400 scale-125' : 'text-zinc-600'} transition-all`}></i>
            <span className="text-xs text-zinc-400 font-medium">آپلود یا رها کردن تصویر</span>
            <input 
              type="file" 
              accept="image/*" 
              onChange={(e) => e.target.files?.[0] && processFile(e.target.files[0])} 
              className="hidden" 
            />
          </label>
        )}
      </div>

      <textarea
        value={description}
        onChange={(e) => onDescriptionChange(e.target.value)}
        placeholder="توضیحات اختیاری..."
        className="w-full bg-black/20 border border-zinc-800 rounded-xl p-3 text-xs focus:outline-none focus:ring-1 focus:ring-violet-500/50 min-h-[60px] text-zinc-300 resize-none"
      />
    </div>
  );
};

export default Uploader;
