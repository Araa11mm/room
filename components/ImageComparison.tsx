import React, { useState } from 'react';
import { Download, Maximize2 } from 'lucide-react';

interface ImageComparisonProps {
  original: string;
  generated: string;
}

export const ImageComparison: React.FC<ImageComparisonProps> = ({ original, generated }) => {
  const [showOriginal, setShowOriginal] = useState(false);

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = generated;
    link.download = 'room-edited.png';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex flex-col gap-4 w-full h-full">
      <div className="relative w-full aspect-video bg-black/40 rounded-xl overflow-hidden shadow-2xl border border-slate-700 group">
        <img 
          src={showOriginal ? original : generated} 
          alt="Room result" 
          className="w-full h-full object-contain transition-opacity duration-300"
        />
        
        <div className="absolute top-4 right-4 flex gap-2">
          <button
            onMouseDown={() => setShowOriginal(true)}
            onMouseUp={() => setShowOriginal(false)}
            onMouseLeave={() => setShowOriginal(false)}
            onTouchStart={() => setShowOriginal(true)}
            onTouchEnd={() => setShowOriginal(false)}
            className="bg-black/60 hover:bg-black/80 text-white px-3 py-1.5 rounded-md text-xs font-semibold backdrop-blur-sm border border-white/10 transition-colors select-none"
          >
            Удерживайте для сравнения
          </button>
        </div>

        <div className="absolute bottom-4 right-4 flex gap-2">
           <button 
            onClick={handleDownload}
            className="p-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-full shadow-lg transition-transform hover:scale-105"
            title="Скачать результат"
          >
            <Download size={20} />
          </button>
        </div>
      </div>
      
      <div className="flex justify-center gap-2 text-sm text-slate-400">
        <span className={showOriginal ? "text-white font-medium" : ""}>Оригинал</span>
        <span>/</span>
        <span className={!showOriginal ? "text-indigo-400 font-medium" : ""}>Результат</span>
      </div>
    </div>
  );
};