
import React, { useRef } from 'react';
import { ModelType } from '../types';

interface ModelUploaderProps {
  onImageUpload: (base64: string, mimeType: string) => void;
  selectedModelType: ModelType;
  onModelTypeChange: (type: ModelType) => void;
}

export const ModelUploader: React.FC<ModelUploaderProps> = ({ 
  onImageUpload, 
  selectedModelType, 
  onModelTypeChange 
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        const base64Data = base64String.split(',')[1];
        const mimeType = file.type;
        onImageUpload(base64Data, mimeType);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center h-full p-8 text-center border-2 border-dashed border-gray-700 rounded-2xl bg-gray-800/30 hover:bg-gray-800/50 transition-colors">
      <div className="w-20 h-20 bg-gray-800 rounded-full flex items-center justify-center mb-6 shadow-lg">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-10 h-10 text-gray-400">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
        </svg>
      </div>
      
      <h2 className="text-2xl font-semibold text-white mb-2">上传模特照片</h2>
      <p className="text-gray-400 mb-6 max-w-md">
        请选择模特类型并上传一张全身站立照片。
      </p>

      {/* Model Type Selection */}
      <div className="flex flex-wrap gap-3 mb-8 justify-center">
        {Object.values(ModelType).map((type) => (
          <button
            key={type}
            onClick={() => onModelTypeChange(type)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              selectedModelType === type
                ? 'bg-purple-600 text-white shadow-lg shadow-purple-900/40 ring-2 ring-purple-400'
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
            }`}
          >
            {type}
          </button>
        ))}
      </div>

      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/*"
        className="hidden"
      />

      <button
        onClick={() => fileInputRef.current?.click()}
        className="px-8 py-3 bg-purple-600 hover:bg-purple-500 text-white font-medium rounded-full transition-all shadow-lg shadow-purple-900/40 flex items-center gap-2"
      >
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5m-13.5-9L12 3m0 0 4.5 4.5M12 3v13.5" />
        </svg>
        选择照片
      </button>
    </div>
  );
};
