
import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { PreviewArea } from './components/PreviewArea';
import { ModelUploader } from './components/ModelUploader';
import { SettingsPanel } from './components/SettingsPanel';
import { AuthModal } from './components/AuthModal'; // Import Auth
import { ClothingCategory, ClothingItem, SelectionState, ImageState, ModelType, GenerationSettings, User } from './types';
import { generateTryOnPreview } from './services/geminiService';
import { WARDROBE_INVENTORY } from './constants';

const App: React.FC = () => {
  // Auth State
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(true);

  // Data State
  // Initial inventory combines System Constants + LocalStorage User Data
  const [inventory, setInventory] = useState<ClothingItem[]>([]);
  
  const [modelImage, setModelImage] = useState<ImageState | null>(null);
  const [selections, setSelections] = useState<SelectionState>({});
  const [generatedPreview, setGeneratedPreview] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [modelType, setModelType] = useState<ModelType>(ModelType.FEMALE_REGULAR);
  const [aiModel, setAiModel] = useState('gemini-2.5-flash-image');

  // Manual API Key State (For production deployment)
  const [showKeyModal, setShowKeyModal] = useState(false);
  const [customApiKey, setCustomApiKey] = useState('');

  // Advanced Settings State
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [genSettings, setGenSettings] = useState<GenerationSettings>({
    prompt: '',
    tuckStyle: 'original',
    pose: 'original',
    background: 'original',
    aspectRatio: '16:9', 
    poseImage: undefined,
    backgroundImage: undefined
  });

  // --- Auth & Data Loading Logic ---
  useEffect(() => {
    // 1. Load System Items (Mocking Database)
    const systemItems = WARDROBE_INVENTORY.map(item => ({...item, type: 'system' as const}));
    
    // 2. Load Persisted User Items (Mocking Database)
    const storedUserItems = localStorage.getItem('fashionLens_userItems');
    let userItems: ClothingItem[] = [];
    if (storedUserItems) {
        try {
            userItems = JSON.parse(storedUserItems);
        } catch (e) { console.error("Failed to parse local items", e); }
    }

    setInventory([...systemItems, ...userItems]);

    // Check for stored API Key
    const storedKey = localStorage.getItem('gemini_api_key');
    if (storedKey) setCustomApiKey(storedKey);
  }, []);

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    setShowAuthModal(false);
    
    // If Guest, clear any previous "User" items from view logic (optional, but cleaner)
    // For now, we just keep the inventory array as is, but Sidebar filters based on role logic
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setShowAuthModal(true);
    setSelections({});
    setModelImage(null);
    setGeneratedPreview(null);
  };

  const handleApiKeySelect = async () => {
    // Priority: Try AI Studio environment selector first
    if ((window as any).aistudio && (window as any).aistudio.openSelectKey) {
        try {
            await (window as any).aistudio.openSelectKey();
        } catch (e) {
            console.error("Failed to open key selector", e);
        }
    } else {
        // Fallback to manual entry for public deployment
        setShowKeyModal(true);
    }
  };

  const handleSaveCustomKey = () => {
      if (customApiKey.trim()) {
          localStorage.setItem('gemini_api_key', customApiKey.trim());
          setShowKeyModal(false);
          setError(null);
      } else {
          // If clearing key
          localStorage.removeItem('gemini_api_key');
          setShowKeyModal(false);
      }
  };

  // --- Inventory Management ---
  const handleAddItem = (newItem: ClothingItem) => {
    setInventory(prev => {
        const updated = [newItem, ...prev];
        
        // If logged in (not guest), persist to localStorage (Mocking Cloud Save)
        if (currentUser && currentUser.role !== 'guest') {
            const userItemsToSave = updated.filter(i => i.type === 'user');
            localStorage.setItem('fashionLens_userItems', JSON.stringify(userItemsToSave));
        }
        return updated;
    });
    handleToggleItem(newItem.category, newItem);
  };

  const handleDeleteItem = (itemId: string) => {
    if (!currentUser) return;
    
    if (!confirm("确定要删除这件单品吗？")) return;

    setInventory(prev => {
        const updated = prev.filter(item => item.id !== itemId);
        
        // Update LocalStorage if needed
        if (currentUser.role !== 'guest') {
             const userItemsToSave = updated.filter(i => i.type === 'user');
             localStorage.setItem('fashionLens_userItems', JSON.stringify(userItemsToSave));
        }
        return updated;
    });

    // Remove from selection if currently selected
    setSelections(prev => {
        const next = { ...prev };
        let changed = false;
        Object.keys(next).forEach(key => {
            if (next[key]?.id === itemId) {
                delete next[key];
                changed = true;
            }
        });
        return changed ? next : prev;
    });
  };

  // Filter inventory for display
  const filteredInventory = inventory.filter(item => item.compatibleTypes.includes(modelType));

  // --- Handlers ---
  const handleImageUpload = (base64Data: string, mimeType: string) => {
    setModelImage({
      base64: base64Data,
      mimeType: mimeType
    });
    setGeneratedPreview(null);
    setError(null);
  };

  const handleToggleItem = (category: ClothingCategory, item: ClothingItem) => {
    setSelections(prev => {
      const currentSelection = prev[category];
      if (currentSelection?.id === item.id) {
        const newState = { ...prev };
        delete newState[category];
        return newState;
      } else {
        return { ...prev, [category]: item };
      }
    });
  };

  const handleResetSelections = () => {
    setSelections({});
    setGeneratedPreview(null);
  };

  const handleModelTypeChange = (newType: ModelType) => {
    setModelType(newType);
    setSelections(prev => {
      const nextSelections: SelectionState = {};
      Object.entries(prev).forEach(([cat, item]) => {
        const clothingItem = item as ClothingItem | null;
        if (clothingItem && clothingItem.compatibleTypes.includes(newType)) {
          nextSelections[cat] = clothingItem;
        }
      });
      return nextSelections;
    });
  };

  const handleGenerate = async () => {
    if (!modelImage) return;

    const selectedItems = Object.values(selections).filter((item): item is ClothingItem => item !== null && item !== undefined);
    
    if (selectedItems.length === 0) {
      setError("请至少选择一件单品以生成预览。");
      return;
    }

    setIsGenerating(true);
    setError(null);
    setIsSettingsOpen(false);

    try {
      const resultImageSrc = await generateTryOnPreview(
        aiModel,
        modelImage.base64,
        modelImage.mimeType,
        selectedItems,
        genSettings 
      );
      setGeneratedPreview(resultImageSrc);
    } catch (err: any) {
      console.error(err);
      let errorMsg = "生成预览失败，请重试。";
      if (err.message?.includes('403') || err.message?.includes('PERMISSION_DENIED') || err.message?.includes('API Key')) {
        errorMsg = "API Key 缺失或无效。请点击右上角 '🔑 API Key' 按钮进行配置。";
        // Auto open modal if manually managed
        if (!(window as any).aistudio) setShowKeyModal(true);
      } else if (err.message) {
        errorMsg = err.message;
      }
      setError(errorMsg);
    } finally {
      setIsGenerating(false);
    }
  };

  // --- Render ---

  // 1. Auth Modal
  if (showAuthModal) {
    return <AuthModal onLogin={handleLogin} />;
  }

  // 2. Main App (Protected)
  return (
    <div className="flex h-screen w-full bg-gray-900 overflow-hidden relative animate-fadeIn">
       
      {/* Left Sidebar: Inventory */}
      {currentUser && (
          <Sidebar 
            inventory={filteredInventory}
            onAddItem={handleAddItem}
            onDeleteItem={handleDeleteItem}
            selections={selections} 
            onToggleItem={handleToggleItem} 
            onReset={handleResetSelections}
            isGenerating={isGenerating}
            activeModelType={modelType}
            currentUser={currentUser}
            onLogout={handleLogout}
          />
      )}

      {/* Main Content - Only shown if model is uploaded, otherwise Uploader */}
      <div className="flex-1 flex flex-col min-w-0 transition-all duration-300 ease-in-out relative">
        
        {!modelImage ? (
            <div className="flex-1 flex items-center justify-center bg-gray-900">
               <div className="max-w-2xl w-full h-[600px]">
                  <ModelUploader 
                    onImageUpload={handleImageUpload} 
                    selectedModelType={modelType}
                    onModelTypeChange={setModelType}
                  />
               </div>
            </div>
        ) : (
            <>
                {/* Header */}
                <div className="h-16 bg-gray-900 border-b border-gray-800 flex items-center justify-between px-6 shrink-0 z-20">
                <div className="flex items-center gap-4">
                    <button 
                    onClick={() => { setModelImage(null); setSelections({}); setGeneratedPreview(null); }}
                    className="text-sm text-gray-400 hover:text-white flex items-center gap-1"
                    >
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
                    </svg>
                    更换模特
                    </button>
                    
                    <div className="h-6 w-px bg-gray-700 mx-2 hidden md:block"></div>
                    <div className="hidden md:flex items-center gap-2">
                        <select 
                        value={modelType}
                        onChange={(e) => handleModelTypeChange(e.target.value as ModelType)}
                        className="bg-gray-800 text-white text-sm border border-gray-700 rounded px-2 py-1 focus:outline-none focus:border-purple-500"
                        disabled={isGenerating}
                        >
                        {Object.values(ModelType).map(t => (
                            <option key={t} value={t}>{t}</option>
                        ))}
                        </select>
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    {/* API Key Selector Button */}
                    <button 
                        onClick={handleApiKeySelect}
                        className="flex items-center gap-1 px-3 py-1.5 bg-gray-800 hover:bg-gray-700 border border-gray-700 rounded-lg text-xs font-medium text-yellow-500 transition-colors"
                        title="设置 Google Cloud API Key"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                          <path fillRule="evenodd" d="M8 7a5 5 0 1 1 3.61 9.329l7.708-7.73a1.5 1.5 0 0 0 0-2.122l-.758-.758a1.5 1.5 0 0 0-2.122 0L13.882 8.35A5.002 5.002 0 0 1 8 7Zm1.5 3a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z" clipRule="evenodd" />
                        </svg>
                        API Key
                    </button>

                    <select 
                        value={aiModel} 
                        onChange={e => setAiModel(e.target.value)} 
                        className="bg-gray-800 text-white text-xs border border-gray-700 rounded p-1 focus:border-purple-500 outline-none hidden md:block"
                        disabled={isGenerating}
                    >
                        <option value="gemini-2.5-flash-image">Flash (快)</option>
                        <option value="gemini-3-pro-image-preview">Pro (强)</option>
                    </select>

                    {error && (
                        <div className="relative group">
                             <span className="text-red-400 text-sm bg-red-900/20 px-3 py-1 rounded-full truncate max-w-[200px] block cursor-pointer" title={error}>{error}</span>
                             {error.includes('API Key') && (
                                 <div className="absolute top-full right-0 mt-2 bg-gray-800 p-3 rounded-lg shadow-xl border border-gray-700 z-50 w-64 hidden group-hover:block animate-fadeIn">
                                     <p className="text-xs text-gray-400 mb-2">部署环境下，模型需要手动配置 API Key 才能运行。</p>
                                     <button onClick={handleApiKeySelect} className="w-full py-1.5 bg-purple-600 hover:bg-purple-500 rounded text-xs text-white">配置 Key</button>
                                 </div>
                             )}
                        </div>
                    )}

                    <button
                    onClick={() => setIsSettingsOpen(!isSettingsOpen)}
                    className={`p-2 rounded-full transition-colors ${isSettingsOpen ? 'bg-purple-600 text-white' : 'bg-gray-800 text-gray-400 hover:bg-gray-700 hover:text-white'}`}
                    title="高级设置"
                    >
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 6h9.75M10.5 6a1.5 1.5 0 1 1-3 0m3 0a1.5 1.5 0 1 0-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-9.75 0h9.75" />
                    </svg>
                    </button>
                    
                    <button
                    onClick={handleGenerate}
                    disabled={isGenerating || Object.keys(selections).length === 0}
                    className={`
                        px-6 py-2 rounded-full font-semibold text-white shadow-lg transition-all flex items-center gap-2
                        ${isGenerating 
                        ? 'bg-gray-600 cursor-wait' 
                        : Object.keys(selections).length === 0 
                            ? 'bg-gray-700 opacity-50 cursor-not-allowed' 
                            : 'bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 hover:shadow-purple-500/25'
                        }
                    `}
                    >
                    {isGenerating ? (
                        <>
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5 animate-spin">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99" />
                        </svg>
                        <span>生成中...</span>
                        </>
                    ) : (
                        <span>生成预览</span>
                    )}
                    </button>
                </div>
                </div>

                {/* Preview Area */}
                <div className="flex-1 bg-gray-950 overflow-hidden relative">
                    <PreviewArea 
                        originalImage={`data:${modelImage.mimeType};base64,${modelImage.base64}`}
                        generatedImage={generatedPreview}
                        isLoading={isGenerating}
                    />
                </div>
            </>
        )}
      </div>

      {/* Right Settings Panel */}
      <SettingsPanel 
        settings={genSettings} 
        onChange={setGenSettings} 
        isOpen={isSettingsOpen} 
        onClose={() => setIsSettingsOpen(false)} 
      />

      {/* API Key Modal (Manual Entry for Public Deployments) */}
      {showKeyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm animate-fadeIn">
            <div className="w-full max-w-md bg-gray-800 rounded-2xl border border-gray-700 shadow-2xl p-6">
                <h3 className="text-xl font-bold text-white mb-4">配置 Gemini API Key</h3>
                <p className="text-gray-400 text-sm mb-4">
                   为了在部署环境中使用，请输入您的 Gemini API Key。它将仅存储在您本地的浏览器中。
                </p>
                <input 
                    type="password"
                    value={customApiKey}
                    onChange={(e) => setCustomApiKey(e.target.value)}
                    placeholder="AIzaSy..."
                    className="w-full bg-gray-900 border border-gray-600 rounded-lg p-3 text-white mb-4 focus:border-purple-500 focus:outline-none font-mono text-sm"
                />
                <div className="flex gap-3">
                    <button 
                        onClick={() => setShowKeyModal(false)}
                        className="flex-1 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
                    >
                        取消
                    </button>
                    <button 
                        onClick={handleSaveCustomKey}
                        className="flex-1 py-2 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-lg transition-colors"
                    >
                        保存
                    </button>
                </div>
                <div className="mt-4 text-xs text-center text-gray-500">
                    没有 Key? <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noreferrer" className="text-purple-400 hover:underline">点击这里获取</a>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};

export default App;
