import React, { useState, useRef } from 'react';
import { Upload, Wand2, X, Image as ImageIcon, Sparkles } from 'lucide-react';
import { editRoomImage } from '../services/geminiService';
import { Button } from './Button';
import { ImageComparison } from './ImageComparison';

export const RoomEditor: React.FC = () => {
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [prompt, setPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setError("Файл слишком большой. Пожалуйста, используйте изображение до 5MB.");
        return;
      }
      
      const reader = new FileReader();
      reader.onloadend = () => {
        setOriginalImage(reader.result as string);
        setGeneratedImage(null);
        setError(null);
        setPrompt('');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveImage = () => {
    setOriginalImage(null);
    setGeneratedImage(null);
    setPrompt('');
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleGenerate = async () => {
    if (!originalImage || !prompt.trim()) return;

    setIsLoading(true);
    setError(null);

    try {
      const result = await editRoomImage(originalImage, prompt);
      if (result.imageUrl) {
        setGeneratedImage(result.imageUrl);
      } else {
        setError("Модель не вернула изображение. Попробуйте изменить запрос.");
      }
    } catch (err: any) {
      setError("Произошла ошибка при обработке изображения. Убедитесь, что ваш API ключ действителен.");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  // Pre-defined suggestions for users
  const suggestions = [
    "Добавь винтажный ковер на пол",
    "Покрась стены в светло-голубой",
    "Поставь цветок в горшке на стол",
    "Замени люстру на современную"
  ];

  return (
    <div className="max-w-5xl mx-auto w-full p-4 md:p-8">
      
      {/* Upload Zone */}
      {!originalImage && (
        <div className="w-full min-h-[400px] border-2 border-dashed border-slate-700 bg-slate-800/50 rounded-2xl flex flex-col items-center justify-center p-8 transition-colors hover:bg-slate-800/80 hover:border-indigo-500/50 cursor-pointer group"
             onClick={() => fileInputRef.current?.click()}>
          <div className="w-20 h-20 bg-slate-700 rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
            <Upload size={32} className="text-indigo-400" />
          </div>
          <h3 className="text-xl font-semibold text-white mb-2">Загрузите фото комнаты</h3>
          <p className="text-slate-400 text-center max-w-md mb-6">
            Нажмите, чтобы выбрать файл. Мы поддерживаем JPG и PNG.
          </p>
          <Button variant="primary" onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }}>
            Выбрать файл
          </Button>
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            accept="image/*" 
            className="hidden" 
          />
        </div>
      )}

      {/* Editor Interface */}
      {originalImage && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Column: Image Area */}
          <div className="lg:col-span-2 space-y-4">
            <div className="bg-slate-800 p-1 rounded-2xl border border-slate-700 shadow-xl overflow-hidden min-h-[300px] flex items-center justify-center relative">
              {generatedImage ? (
                <ImageComparison original={originalImage} generated={generatedImage} />
              ) : (
                 <div className="relative w-full">
                    <img 
                      src={originalImage} 
                      alt="Original room" 
                      className="w-full h-auto rounded-xl max-h-[600px] object-contain mx-auto"
                    />
                    <button 
                      onClick={handleRemoveImage}
                      className="absolute top-4 right-4 bg-black/50 hover:bg-red-500/80 text-white p-2 rounded-full backdrop-blur-sm transition-colors"
                      title="Удалить фото"
                    >
                      <X size={18} />
                    </button>
                 </div>
              )}
              
              {isLoading && (
                <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-sm flex flex-col items-center justify-center z-10">
                   <div className="relative">
                     <div className="absolute inset-0 bg-indigo-500 blur-xl opacity-20 rounded-full animate-pulse"></div>
                     <Sparkles className="text-indigo-400 animate-bounce mb-4" size={48} />
                   </div>
                   <p className="text-xl font-medium text-white mb-2">Gemini думает...</p>
                   <p className="text-sm text-slate-400">Обновляем интерьер, сохраняя детали</p>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Controls */}
          <div className="flex flex-col gap-6">
            <div className="bg-slate-800 rounded-2xl p-6 border border-slate-700 shadow-lg">
              <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <Wand2 className="text-indigo-400" size={20} />
                Редактор
              </h2>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Что изменить?
                  </label>
                  <textarea
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="Например: Поставь современное кресло в левый угол..."
                    className="w-full bg-slate-900 border border-slate-600 rounded-lg p-3 text-white placeholder-slate-500 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none resize-none h-32 text-sm leading-relaxed"
                  />
                </div>

                {/* Suggestions Pills */}
                <div className="flex flex-wrap gap-2">
                  {suggestions.map((s) => (
                    <button
                      key={s}
                      onClick={() => setPrompt(s)}
                      className="text-xs bg-slate-700 hover:bg-slate-600 text-slate-300 px-3 py-1.5 rounded-full transition-colors border border-slate-600"
                    >
                      {s}
                    </button>
                  ))}
                </div>

                {error && (
                  <div className="p-3 bg-red-900/30 border border-red-800 rounded-lg text-red-200 text-sm">
                    {error}
                  </div>
                )}

                <Button 
                  onClick={handleGenerate} 
                  isLoading={isLoading} 
                  disabled={!prompt.trim()} 
                  className="w-full py-3 text-base"
                >
                  {generatedImage ? 'Изменить снова' : 'Применить изменения'}
                </Button>
                
                {generatedImage && (
                  <Button 
                    variant="outline" 
                    onClick={() => { setGeneratedImage(null); setPrompt(''); }} 
                    className="w-full"
                  >
                    Сбросить результат
                  </Button>
                )}
              </div>
            </div>

            <div className="bg-indigo-900/20 border border-indigo-500/20 rounded-xl p-4">
              <div className="flex gap-3">
                <div className="bg-indigo-500/20 p-2 rounded-lg h-fit">
                   <ImageIcon size={20} className="text-indigo-400" />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-indigo-100 mb-1">Совет</h4>
                  <p className="text-xs text-indigo-200/70 leading-relaxed">
                    Чем конкретнее вы опишете объект и его расположение, тем реалистичнее будет результат. Gemini сохранит освещение и перспективу вашей комнаты.
                  </p>
                </div>
              </div>
            </div>
          </div>

        </div>
      )}
    </div>
  );
};