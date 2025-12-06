
import React, { useRef } from 'react';
import { GenerationSettings, AspectRatio } from '../types';
import { POSES, BACKGROUNDS, ASPECT_RATIOS, TUCK_STYLES } from '../constants';

interface SettingsPanelProps {
  settings: GenerationSettings;
  onChange: (newSettings: GenerationSettings) => void;
  isOpen: boolean;
  onClose: () => void;
}

export const SettingsPanel: React.FC<SettingsPanelProps> = ({ settings, onChange, isOpen, onClose }) => {
  const poseInputRef = useRef<HTMLInputElement>(null);
  const bgInputRef = useRef<HTMLInputElement>(null);

  const handleChange = (key: keyof GenerationSettings, value: any) => {
    onChange({ ...settings, [key]: value });
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, key: 'poseImage' | 'backgroundImage') => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        // We only want the base64 data part usually, but let's keep it simple and store full data url for preview, 
        // splitting it in the service if needed.
        const result = reader.result as string;
        handleChange(key, result);
      };
      reader.readAsDataURL(file);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-y-0 right-0 w-80 bg-gray-800 shadow-2xl border-l border-gray-700 transform transition-transform duration-300 ease-in-out z-40 flex flex-col">
      <div className="p-6 border-b border-gray-700 flex justify-between items-center bg-gray-900">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6 text-purple-400">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 13.5V3.75m0 9.75a1.5 1.5 0 0 1 0 3m0-3a1.5 1.5 0 0 0 0 3m0 3.75V16.5m12-3V3.75m0 9.75a1.5 1.5 0 0 1 0 3m0-3a1.5 1.5 0 0 0 0 3m0 3.75V16.5m-6-9V3.75m0 3.75a1.5 1.5 0 0 1 0 3m0-3a1.5 1.5 0 0 0 0 3m0 9.75V10.5" />
          </svg>
          高级设置
        </h2>
        <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar pb-20">
        {/* 1. Prompt */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            辅助提示词 (Prompt)
          </label>
          <p className="text-xs text-gray-500 mb-2">描述光影、材质细节或画面风格。</p>
          <textarea
            value={settings.prompt}
            onChange={(e) => handleChange('prompt', e.target.value)}
            className="w-full bg-gray-900 border border-gray-600 rounded-lg p-3 text-sm text-white focus:border-purple-500 focus:outline-none h-24 resize-none placeholder-gray-600"
            placeholder="例如：赛博朋克风格，顶光照明，电影质感..."
          />
        </div>

        {/* 2. Tuck Style (New) */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            上衣穿法 (Tuck Style)
          </label>
          <div className="grid grid-cols-1 gap-2">
            {TUCK_STYLES.map((style) => (
              <button
                key={style.value}
                onClick={() => handleChange('tuckStyle', style.value)}
                className={`px-3 py-2 rounded-lg text-sm font-medium border transition-colors text-left flex items-center justify-between ${
                  settings.tuckStyle === style.value
                    ? 'bg-purple-600 border-purple-500 text-white shadow-lg'
                    : 'bg-gray-800 border-gray-600 text-gray-400 hover:border-gray-500'
                }`}
              >
                <span>{style.label}</span>
                {settings.tuckStyle === style.value && (
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                  </svg>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* 3. Pose */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-300">
            模特动作 (Pose)
          </label>
          <select
            value={settings.pose}
            onChange={(e) => handleChange('pose', e.target.value)}
            className="w-full bg-gray-900 border border-gray-600 rounded-lg p-3 text-sm text-white focus:border-purple-500 focus:outline-none"
            disabled={!!settings.poseImage}
          >
            {POSES.map((pose) => (
              <option key={pose.value} value={pose.value}>
                {pose.label}
              </option>
            ))}
          </select>
          
          <div className="mt-2">
             <div className="flex justify-between items-center mb-1">
                <span className="text-xs text-gray-500">或上传参考图 (优先使用)</span>
                {settings.poseImage && (
                  <button onClick={() => handleChange('poseImage', undefined)} className="text-xs text-red-400 hover:text-red-300">删除图片</button>
                )}
             </div>
             <div 
               onClick={() => poseInputRef.current?.click()}
               className={`w-full h-24 border-2 border-dashed rounded-lg flex items-center justify-center cursor-pointer overflow-hidden relative transition-colors ${settings.poseImage ? 'border-purple-500' : 'border-gray-700 hover:border-gray-500 bg-gray-900'}`}
             >
                {settings.poseImage ? (
                  <img src={settings.poseImage} className="w-full h-full object-cover opacity-60" />
                ) : (
                  <span className="text-xs text-gray-500">+ 上传动作参考</span>
                )}
                {settings.poseImage && <div className="absolute inset-0 flex items-center justify-center font-bold text-white drop-shadow-md">已使用参考图</div>}
                <input ref={poseInputRef} type="file" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e, 'poseImage')} />
             </div>
          </div>
        </div>

        {/* 4. Background */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-300">
            背景环境 (Background)
          </label>
          <select
            value={settings.background}
            onChange={(e) => handleChange('background', e.target.value)}
            className="w-full bg-gray-900 border border-gray-600 rounded-lg p-3 text-sm text-white focus:border-purple-500 focus:outline-none"
            disabled={!!settings.backgroundImage}
          >
            {BACKGROUNDS.map((bg) => (
              <option key={bg.value} value={bg.value}>
                {bg.label}
              </option>
            ))}
          </select>

           <div className="mt-2">
             <div className="flex justify-between items-center mb-1">
                <span className="text-xs text-gray-500">或上传参考图 (优先使用)</span>
                {settings.backgroundImage && (
                  <button onClick={() => handleChange('backgroundImage', undefined)} className="text-xs text-red-400 hover:text-red-300">删除图片</button>
                )}
             </div>
             <div 
               onClick={() => bgInputRef.current?.click()}
               className={`w-full h-24 border-2 border-dashed rounded-lg flex items-center justify-center cursor-pointer overflow-hidden relative transition-colors ${settings.backgroundImage ? 'border-purple-500' : 'border-gray-700 hover:border-gray-500 bg-gray-900'}`}
             >
                {settings.backgroundImage ? (
                  <img src={settings.backgroundImage} className="w-full h-full object-cover opacity-60" />
                ) : (
                  <span className="text-xs text-gray-500">+ 上传背景参考</span>
                )}
                 {settings.backgroundImage && <div className="absolute inset-0 flex items-center justify-center font-bold text-white drop-shadow-md">已使用参考图</div>}
                <input ref={bgInputRef} type="file" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e, 'backgroundImage')} />
             </div>
          </div>
        </div>

        {/* 5. Aspect Ratio */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            输出尺寸 (Aspect Ratio)
          </label>
          <div className="grid grid-cols-2 gap-2">
            {ASPECT_RATIOS.map((ratio) => (
              <button
                key={ratio.value}
                onClick={() => handleChange('aspectRatio', ratio.value)}
                className={`px-3 py-2 rounded-lg text-xs font-medium border transition-colors ${
                  settings.aspectRatio === ratio.value
                    ? 'bg-purple-600 border-purple-500 text-white shadow-lg'
                    : 'bg-gray-800 border-gray-600 text-gray-400 hover:border-gray-500'
                }`}
              >
                {ratio.label}
              </button>
            ))}
          </div>
        </div>

        {/* 6. Reset */}
        <div className="pt-2">
            <button 
            onClick={() => onChange({prompt: '', tuckStyle: 'original', pose: 'original', background: 'original', aspectRatio: '1:1', poseImage: undefined, backgroundImage: undefined})}
            className="w-full py-2 text-xs text-gray-500 hover:text-white transition-colors border border-gray-700 rounded hover:bg-gray-700"
            >
            重置所有高级设置
            </button>
        </div>
      </div>
      
      {/* Footer: Done Button */}
      <div className="p-4 border-t border-gray-700 bg-gray-900 absolute bottom-0 left-0 right-0">
        <button 
          onClick={onClose}
          className="w-full py-3 rounded-lg font-bold text-white bg-purple-600 hover:bg-purple-500 shadow-lg transition-colors flex items-center justify-center gap-2"
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
            <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
          </svg>
          完成设置
        </button>
      </div>
    </div>
  );
};
