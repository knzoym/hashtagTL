import React from 'react';

interface CanvasControlsProps {
  zoomLevel: number;
  onZoomChange: (zoom: number) => void;
}

const CanvasControls: React.FC<CanvasControlsProps> = ({
  zoomLevel,
  onZoomChange
}) => {
  const handleZoomIn = () => {
    onZoomChange(Math.min(5, zoomLevel + 0.1));
  };

  const handleZoomOut = () => {
    onZoomChange(Math.max(0.1, zoomLevel - 0.1));
  };

  const handleZoomReset = () => {
    onZoomChange(1);
  };

  return (
    <div className="absolute bottom-4 right-4 z-30 bg-white border border-gray-200 rounded-lg shadow-md p-2">
      <div className="flex items-center space-x-2">
        <button
          onClick={handleZoomOut}
          className="px-2 py-1 text-xs bg-gray-200 rounded hover:bg-gray-300 transition-colors duration-200"
          title="縮小"
        >
          −
        </button>
        
        <span className="text-xs min-w-[3rem] text-center">
          {Math.round(zoomLevel * 100)}%
        </span>
        
        <button
          onClick={handleZoomIn}
          className="px-2 py-1 text-xs bg-gray-200 rounded hover:bg-gray-300 transition-colors duration-200"
          title="拡大"
        >
          +
        </button>
        
        <div className="w-px h-4 bg-gray-300" />
        
        <button
          onClick={handleZoomReset}
          className="px-2 py-1 text-xs bg-gray-200 rounded hover:bg-gray-300 transition-colors duration-200"
          title="リセット"
        >
          100%
        </button>
      </div>
    </div>
  );
};

export default CanvasControls;