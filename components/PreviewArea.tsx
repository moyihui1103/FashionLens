
import React, { useState, useRef, useEffect } from 'react';

interface PreviewAreaProps {
  originalImage: string;
  generatedImage: string | null;
  isLoading: boolean;
}

export const PreviewArea: React.FC<PreviewAreaProps> = ({ originalImage, generatedImage, isLoading }) => {
  const [viewMode, setViewMode] = useState<'generated' | 'original'>('generated');
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Zoom & Pan State
  const [scale, setScale] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef({ x: 0, y: 0 });

  const currentImage = viewMode === 'original' ? originalImage : (generatedImage || originalImage);
  const hasResult = !!generatedImage;

  // Reset zoom when opening/closing fullscreen or changing images
  useEffect(() => {
    setScale(1);
    setPosition({ x: 0, y: 0 });
  }, [isFullscreen, currentImage, viewMode]);

  const toggleFullscreen = () => setIsFullscreen(!isFullscreen);

  // --- Zoom Handlers ---
  const handleWheel = (e: React.WheelEvent) => {
    if (!isFullscreen) return;
    e.stopPropagation();
    
    // Zoom limits
    const minScale = 0.5;
    const maxScale = 5;
    const zoomSpeed = 0.001;

    let newScale = scale - e.deltaY * zoomSpeed;
    newScale = Math.min(Math.max(minScale, newScale), maxScale);

    setScale(newScale);
  };

  const handleZoomIn = () => setScale(prev => Math.min(prev + 0.5, 5));
  const handleZoomOut = () => setScale(prev => Math.max(prev - 0.5, 0.5));
  const handleResetZoom = () => {
    setScale(1);
    setPosition({ x: 0, y: 0 });
  };

  // --- Pan Handlers ---
  const handleMouseDown = (e: React.MouseEvent) => {
    if (!isFullscreen) return;
    e.preventDefault();
    setIsDragging(true);
    dragStartRef.current = { x: e.clientX - position.x, y: e.clientY - position.y };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || !isFullscreen) return;
    e.preventDefault();
    setPosition({
      x: e.clientX - dragStartRef.current.x,
      y: e.clientY - dragStartRef.current.y
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  return (
    <>
      {/* Fullscreen Overlay */}
      {isFullscreen && (
        <div 
          className="fixed inset-0 z-[100] bg-black flex flex-col items-center justify-center animate-fadeIn overflow-hidden"
          onWheel={handleWheel}
        >
          {/* Top Bar Controls */}
          <div className="absolute top-0 left-0 right-0 p-4 flex justify-between items-center z-50 bg-gradient-to-b from-black/80 to-transparent pointer-events-none">
             {/* Toggle Generated/Original */}
             <div className="bg-gray-800/80 backdrop-blur rounded-full p-1 border border-gray-700 shadow-xl flex gap-1 pointer-events-auto">
                <button
                  onClick={() => setViewMode('original')}
                  className={`px-4 py-1.5 rounded-full text-xs font-medium transition-colors ${viewMode === 'original' ? 'bg-gray-600 text-white shadow-sm' : 'text-gray-400 hover:text-white hover:bg-gray-700/50'}`}
                >
                  原图
                </button>
                <button
                  onClick={() => setViewMode('generated')}
                  disabled={!hasResult}
                  className={`px-4 py-1.5 rounded-full text-xs font-medium transition-colors ${viewMode === 'generated' ? 'bg-purple-600 text-white shadow-sm' : 'text-gray-400 hover:text-white hover:bg-gray-700/50 disabled:opacity-50'}`}
                >
                  预览
                </button>
              </div>

              {/* Close Button */}
              <button
                onClick={toggleFullscreen}
                className="p-2 bg-gray-800/50 hover:bg-gray-700 text-white rounded-full transition-colors backdrop-blur-sm pointer-events-auto"
                title="退出全屏"
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                </svg>
              </button>
          </div>

          {/* Fullscreen Image Canvas */}
          <div 
            className="w-full h-full flex items-center justify-center overflow-hidden cursor-move"
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
          >
             <img 
               src={currentImage} 
               alt="Fullscreen Preview" 
               className="max-w-none transition-transform duration-75 ease-linear select-none"
               style={{
                 transform: `translate(${position.x}px, ${position.y}px) scale(${scale})`,
                 cursor: isDragging ? 'grabbing' : 'grab',
                 maxHeight: scale <= 1 ? '100%' : 'none',
                 maxWidth: scale <= 1 ? '100%' : 'none',
               }}
               draggable={false}
             />
          </div>

          {/* Bottom Zoom Controls */}
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 bg-gray-800/90 backdrop-blur rounded-full px-4 py-2 border border-gray-700 shadow-xl">
             <button onClick={handleZoomOut} className="p-2 text-gray-300 hover:text-white hover:bg-gray-700 rounded-full transition-colors" title="缩小">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 12h-15" />
                </svg>
             </button>
             <span className="text-sm font-mono text-gray-300 min-w-[3rem] text-center">{Math.round(scale * 100)}%</span>
             <button onClick={handleZoomIn} className="p-2 text-gray-300 hover:text-white hover:bg-gray-700 rounded-full transition-colors" title="放大">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                </svg>
             </button>
             <div className="w-px h-5 bg-gray-600 mx-1"></div>
             <button onClick={handleResetZoom} className="p-2 text-gray-300 hover:text-white hover:bg-gray-700 rounded-full transition-colors" title="重置">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 3.75v4.5m0-4.5h4.5m-4.5 0L9 9M3.75 20.25v-4.5m0 4.5h4.5m-4.5 0L9 15M20.25 3.75h-4.5m4.5 0v4.5m0-4.5L15 9m5.25 11.25h-4.5m4.5 0v-4.5m0 4.5L15 15" />
                </svg>
             </button>
          </div>
        </div>
      )}

      {/* Standard Layout */}
      <div className="relative w-full h-full bg-gray-950 flex flex-col">
        
        {/* View Controls (Floating) */}
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20 bg-gray-800/90 backdrop-blur rounded-full p-1 border border-gray-700 shadow-lg flex gap-1">
          <button
            onClick={() => setViewMode('original')}
            className={`px-4 py-1.5 rounded-full text-xs font-medium transition-colors ${viewMode === 'original' ? 'bg-gray-700 text-white' : 'text-gray-400 hover:text-white'}`}
          >
            原图
          </button>
          <button
            onClick={() => setViewMode('generated')}
            disabled={!hasResult}
            className={`px-4 py-1.5 rounded-full text-xs font-medium transition-colors ${viewMode === 'generated' ? 'bg-purple-600 text-white' : 'text-gray-400 hover:text-white disabled:opacity-50'}`}
          >
            预览
          </button>
        </div>

        {/* Fullscreen Trigger Button */}
        <button 
          onClick={toggleFullscreen}
          className="absolute top-4 right-4 z-20 p-2 text-gray-400 hover:text-white bg-gray-800/80 hover:bg-gray-700 backdrop-blur rounded-lg border border-gray-700 transition-all shadow-lg"
          title="全屏查看"
        >
           <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
             <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 3.75v4.5m0-4.5h4.5m-4.5 0L9 9M3.75 20.25v-4.5m0 4.5h4.5m-4.5 0L9 15M20.25 3.75h-4.5m4.5 0v4.5m0-4.5L15 9m5.25 11.25h-4.5m4.5 0v-4.5m0 4.5L15 15" />
           </svg>
        </button>

        {/* Main Canvas Area */}
        <div className="flex-1 w-full h-full relative overflow-hidden flex items-center justify-center p-2">
          
          {/* Loading Overlay */}
          {isLoading && (
            <div className="absolute inset-0 z-30 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center text-white">
              <div className="relative w-16 h-16 mb-4">
                <div className="absolute inset-0 border-4 border-gray-700 rounded-full"></div>
                <div className="absolute inset-0 border-4 border-t-purple-500 border-r-transparent border-b-transparent border-l-transparent rounded-full animate-spin"></div>
              </div>
              <h3 className="text-lg font-semibold animate-pulse">正在合成服装...</h3>
            </div>
          )}

          <div className="relative w-full h-full flex items-center justify-center">
             {/* Image Display - CSS ensures no cropping */}
             <img 
               src={currentImage} 
               alt="Model Preview" 
               className="max-w-full max-h-full w-auto h-auto object-contain shadow-2xl rounded-lg"
             />
             
             {/* Placeholder when no result */}
             {viewMode === 'generated' && !generatedImage && !isLoading && (
               <div className="absolute inset-0 flex items-center justify-center bg-black/40 text-white font-medium">
                  <p className="bg-gray-800 px-4 py-2 rounded-lg text-sm shadow-lg">选择单品并点击“生成预览”</p>
               </div>
             )}
          </div>
        </div>
        
        {/* Status Bar */}
        <div className="h-8 bg-gray-900 border-t border-gray-800 flex items-center justify-between px-4 text-[10px] text-gray-500 shrink-0">
          <div className="flex items-center gap-2">
            <div className={`w-1.5 h-1.5 rounded-full ${isLoading ? 'bg-yellow-500 animate-pulse' : generatedImage ? 'bg-green-500' : 'bg-gray-600'}`} />
            {isLoading ? '处理中...' : generatedImage ? '预览已就绪' : '等待生成'}
          </div>
          <div>
            {generatedImage && "Gemini 2.5 AI 生成"}
          </div>
        </div>
      </div>
    </>
  );
};
