
import React, { useState, useRef } from 'react';
import { CATEGORIES } from '../constants';
import { ClothingCategory, ClothingItem, SelectionState, ModelType, User } from '../types';

interface SidebarProps {
  inventory: ClothingItem[];
  onAddItem: (item: ClothingItem) => void;
  onDeleteItem?: (itemId: string) => void; 
  selections: SelectionState;
  onToggleItem: (category: ClothingCategory, item: ClothingItem) => void;
  onReset: () => void;
  isGenerating: boolean;
  activeModelType: ModelType;
  currentUser: User;
  onLogout: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ 
  inventory, 
  onAddItem,
  onDeleteItem,
  selections, 
  onToggleItem, 
  onReset, 
  isGenerating,
  activeModelType,
  currentUser,
  onLogout
}) => {
  const [activeCategory, setActiveCategory] = useState<ClothingCategory>(ClothingCategory.TOPS);
  const [isAddingMode, setIsAddingMode] = useState(false);
  const [imageLoadErrors, setImageLoadErrors] = useState<Record<string, boolean>>({});
  
  // Add Item Form State
  const [newItemImage, setNewItemImage] = useState<string | null>(null);
  const [newItemName, setNewItemName] = useState('');
  const [newItemDescription, setNewItemDescription] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const tabsContainerRef = useRef<HTMLDivElement>(null);

  // Filter items for the current category
  const categoryItems = inventory.filter(item => item.category === activeCategory);
  
  // Partition items into System vs User
  const systemItems = categoryItems.filter(item => !item.type || item.type === 'system');
  const userItems = categoryItems.filter(item => item.type === 'user' || item.type === 'guest');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewItemImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveItem = () => {
    if (!newItemImage || !newItemName || !newItemDescription) return;

    // Determine ownership based on role
    let itemType: 'user' | 'guest' | 'system' = 'user';
    if (currentUser.role === 'guest') itemType = 'guest';
    if (currentUser.role === 'admin') itemType = 'system'; // Admins add to system by default in this mock

    const newItem: ClothingItem = {
      id: `${itemType}-${Date.now()}`,
      name: newItemName,
      description: newItemDescription,
      category: activeCategory,
      colorPreview: '#4c1d95',
      image: newItemImage.split(',')[1],
      compatibleTypes: [activeModelType],
      type: itemType,
      ownerId: currentUser.id,
      createdAt: Date.now()
    };

    onAddItem(newItem);
    setIsAddingMode(false);
    setNewItemImage(null);
    setNewItemName('');
    setNewItemDescription('');
  };

  const handleCancelAdd = () => {
    setIsAddingMode(false);
    setNewItemImage(null);
    setNewItemName('');
    setNewItemDescription('');
  };

  const handleImageError = (itemId: string) => {
    setImageLoadErrors(prev => ({ ...prev, [itemId]: true }));
  };

  const scrollTabs = (direction: 'left' | 'right') => {
    if (tabsContainerRef.current) {
      const scrollAmount = 200;
      tabsContainerRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  const renderItemCard = (item: ClothingItem) => {
    const isSelected = selections[item.category]?.id === item.id;
    const hasImageError = imageLoadErrors[item.id];
    
    // Check permission to delete
    // Admins can delete anything (mock logic), Users can delete their own, Guests can delete their own
    const canDelete = currentUser.role === 'admin' 
      ? true 
      : (item.type === 'user' && item.ownerId === currentUser.id) || (item.type === 'guest');

    let imgSrc = "";
    if (item.image) {
        imgSrc = `data:image/png;base64,${item.image}`; 
    } else if (item.imagePath) {
        imgSrc = item.imagePath;
    }

    return (
        <div
        key={item.id}
        onClick={() => !isGenerating && onToggleItem(item.category, item)}
        role="button"
        tabIndex={0}
        className={`group relative flex flex-col items-start p-3 rounded-xl border transition-all duration-200 text-left overflow-hidden cursor-pointer ${
            isSelected
            ? 'border-purple-500 bg-purple-900/20 shadow-[0_0_15px_rgba(168,85,247,0.3)]'
            : 'border-gray-700 bg-gray-800/50 hover:border-gray-500 hover:bg-gray-700'
        } ${isGenerating ? 'opacity-50 cursor-not-allowed pointer-events-none' : ''}`}
        >
        <div className="flex items-center justify-between w-full mb-2 relative">
            {imgSrc && !hasImageError ? (
                <div className="w-full h-24 mb-2 rounded-lg overflow-hidden bg-gray-900 border border-gray-700 relative">
                <img src={imgSrc} alt={item.name} className="w-full h-full object-contain" onError={() => handleImageError(item.id)} />
                </div>
            ) : (
                <div className="w-full h-24 mb-2 rounded-lg border border-dashed border-gray-600 flex flex-col items-center justify-center relative bg-gray-900/50">
                    <span className="text-[10px] text-gray-500 mb-1">图片缺失</span>
                    {item.imagePath && <p className="text-[7px] text-red-400 break-all text-center px-1">{item.imagePath}</p>}
                </div>
            )}
            
            {/* Delete Button */}
            {canDelete && onDeleteItem && (
                <button 
                    onClick={(e) => { 
                        e.stopPropagation(); 
                        onDeleteItem(item.id); 
                    }}
                    className="absolute -top-2 -right-2 bg-red-600 hover:bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-md z-20 text-sm font-bold pointer-events-auto"
                    title="删除"
                >×</button>
            )}
        </div>
        
        {isSelected && <div className="absolute top-3 right-3 w-2 h-2 rounded-full bg-purple-500 animate-pulse shadow-[0_0_8px_#a855f7]" />}

        <span className={`text-sm font-medium line-clamp-1 w-full ${isSelected ? 'text-white' : 'text-gray-300'}`}>{item.name}</span>
        
        {/* Type Badge */}
        <div className="mt-1 flex gap-1">
           {(item.type === 'user' || item.type === 'guest') && (
               <span className={`text-[9px] px-1.5 py-0.5 rounded border ${item.type === 'guest' ? 'border-yellow-600/50 text-yellow-500 bg-yellow-900/20' : 'border-blue-600/50 text-blue-400 bg-blue-900/20'}`}>
                   {item.type === 'guest' ? '临时' : '私有'}
               </span>
           )}
           {item.type === 'system' && currentUser.role === 'admin' && (
               <span className="text-[9px] px-1.5 py-0.5 rounded border border-purple-600/50 text-purple-400 bg-purple-900/20">系统</span>
           )}
        </div>
        </div>
    );
  };

  return (
    <div className="w-full md:w-96 bg-gray-800 h-full flex flex-col border-r border-gray-700 shadow-xl z-10 relative">
      
      {/* Header with User Info */}
      <div className="p-4 border-b border-gray-700 bg-gray-900">
        <div className="flex justify-between items-start mb-2">
            <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            FashionLens
            <span className="text-xs font-normal text-gray-400 bg-gray-800 px-2 py-0.5 rounded-full border border-gray-700">{activeModelType}</span>
            </h2>
            <button onClick={onLogout} className="text-xs text-red-400 hover:text-red-300 underline">退出</button>
        </div>
        
        <div className="flex items-center gap-2 p-2 rounded-lg bg-gray-800/50 border border-gray-700/50">
            <div className={`w-2 h-2 rounded-full ${currentUser.role === 'guest' ? 'bg-yellow-500' : currentUser.role === 'admin' ? 'bg-red-500' : 'bg-green-500'}`}></div>
            <div className="flex-1 overflow-hidden">
                <p className="text-sm font-medium text-gray-200 truncate">{currentUser.name}</p>
                <p className="text-[10px] text-gray-500 uppercase tracking-wide">
                    {currentUser.role === 'guest' ? '游客模式 (不保存)' : currentUser.role === 'admin' ? '管理员模式' : '员工已登录'}
                </p>
            </div>
        </div>
      </div>

      {/* Category Tabs */}
      {!isAddingMode && (
        <div className="flex items-center border-b border-gray-700 bg-gray-800 py-2 px-2 relative">
          <button onClick={() => scrollTabs('left')} className="p-1.5 text-gray-400 hover:text-white rounded-full"><svg className="w-5 h-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M12.79 5.23a.75.75 0 01-.02 1.06L8.832 10l3.938 3.71a.75.75 0 11-1.04 1.08l-4.5-4.25a.75.75 0 010-1.08l4.5-4.25a.75.75 0 011.06.02z" clipRule="evenodd" /></svg></button>
          <div ref={tabsContainerRef} className="flex overflow-x-auto gap-2 no-scrollbar mx-1 scroll-smooth flex-1">
            {CATEGORIES.map((cat) => (
              <button key={cat} onClick={() => setActiveCategory(cat)} className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all duration-200 shrink-0 ${activeCategory === cat ? 'bg-purple-600 text-white shadow-lg' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'}`}>{cat}</button>
            ))}
          </div>
          <button onClick={() => scrollTabs('right')} className="p-1.5 text-gray-400 hover:text-white rounded-full"><svg className="w-5 h-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M7.21 14.77a.75.75 0 01.02-1.06L11.168 10 7.23 6.29a.75.75 0 111.04-1.08l4.5 4.25a.75.75 0 010 1.08l-4.5 4.25a.75.75 0 01-1.06-.02z" clipRule="evenodd" /></svg></button>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
        {isAddingMode ? (
          // Add Form
          <div className="h-full flex flex-col animate-fadeIn">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-white font-semibold">
                  添加{currentUser.role === 'admin' ? '系统' : (currentUser.role === 'guest' ? '临时' : '私有')}单品: {activeCategory}
              </h3>
              <button onClick={handleCancelAdd} className="text-gray-400 hover:text-white">x</button>
            </div>
            
            <div className="space-y-4">
              <div onClick={() => fileInputRef.current?.click()} className={`aspect-square w-full rounded-xl border-2 border-dashed border-gray-600 cursor-pointer flex items-center justify-center overflow-hidden ${!newItemImage ? 'bg-gray-800' : ''}`}>
                {newItemImage ? <img src={newItemImage} className="w-full h-full object-contain" /> : <span className="text-sm text-gray-500">上传图片</span>}
                <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
              </div>
              <input type="text" value={newItemName} onChange={(e) => setNewItemName(e.target.value)} className="w-full bg-gray-900 border border-gray-700 rounded-lg p-2 text-sm text-white" placeholder="名称" />
              <textarea value={newItemDescription} onChange={(e) => setNewItemDescription(e.target.value)} className="w-full bg-gray-900 border border-gray-700 rounded-lg p-2 text-sm text-white h-24" placeholder="描述..." />
              <button onClick={handleSaveItem} disabled={!newItemImage} className={`w-full text-white py-3 rounded-lg font-medium ${currentUser.role === 'guest' ? 'bg-yellow-600 hover:bg-yellow-500' : 'bg-purple-600 hover:bg-purple-500'}`}>
                  {currentUser.role === 'guest' ? '添加 (仅本次有效)' : '保存到我的衣橱'}
              </button>
              {currentUser.role === 'guest' && <p className="text-xs text-yellow-500 text-center">游客模式上传的内容不会保存到云端</p>}
            </div>
          </div>
        ) : (
          <>
            {/* Action Bar */}
            <div className="grid grid-cols-2 gap-3 mb-4">
               <button onClick={() => setIsAddingMode(true)} className="flex items-center justify-center gap-2 py-3 rounded-xl border border-dashed border-gray-600 bg-gray-800/50 hover:bg-gray-700 hover:border-gray-400 group col-span-2">
                 <span className="w-5 h-5 rounded-full bg-gray-700 flex items-center justify-center text-white text-xs group-hover:bg-purple-600 transition-colors">+</span>
                 <span className="text-sm text-gray-400 group-hover:text-white">上传新{activeCategory}</span>
               </button>
            </div>

            {/* User Inventory Section (If logged in or added items as guest) */}
            {userItems.length > 0 && (
                <div className="mb-6">
                    <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
                        我的样衣 ({userItems.length})
                    </h3>
                    <div className="grid grid-cols-2 gap-3">
                        {userItems.map(renderItemCard)}
                    </div>
                </div>
            )}

            {/* System Inventory Section */}
            <div>
                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                     <span className="w-1.5 h-1.5 rounded-full bg-purple-500"></span>
                     系统库 ({systemItems.length})
                </h3>
                {systemItems.length === 0 ? (
                    <div className="text-center py-8 text-gray-600 text-xs">暂无系统单品</div>
                ) : (
                    <div className="grid grid-cols-2 gap-3 pb-20">
                        {systemItems.map(renderItemCard)}
                    </div>
                )}
            </div>
          </>
        )}
      </div>

      {!isAddingMode && (
        <div className="p-4 bg-gray-900 border-t border-gray-700">
          <div className="flex items-center justify-between text-xs text-gray-400 mb-2">
             <span>已选 <span className="font-bold text-white">{Object.values(selections).filter(Boolean).length}</span> 件</span>
             <button onClick={onReset} className="text-red-400 hover:text-red-300">清空</button>
          </div>
        </div>
      )}
    </div>
  );
};
