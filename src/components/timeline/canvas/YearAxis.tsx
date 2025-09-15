// src/components/timeline/canvas/YearAxis.tsx
// 新しい座標システムを使った改良版

import React from 'react';
import coordinateSystem from '../utils/coordinateSystem';

interface YearAxisProps {
  position: 'top' | 'bottom';
  screenWidth: number;
  onMouseDown: (e: React.MouseEvent) => void;
  onMouseMove: (e: React.MouseEvent) => void;
  onMouseUp: () => void;
  onMouseLeave: () => void;
}

const YearAxis: React.FC<YearAxisProps> = ({
  position,
  screenWidth,
  onMouseDown,
  onMouseMove,
  onMouseUp,
  onMouseLeave
}) => {
  // 座標システムから年ラベルを取得
  const yearLabels = coordinateSystem.generateYearLabels(screenWidth);
  
  // 年の表示フォーマット
  const formatYear = (year: number): string => {
    if (year === 0) return 'AD 0';
    if (year < 0) return `BC ${Math.abs(year)}`;
    return year.toString();
  };
  
  // 現在年の判定
  const currentYear = new Date().getFullYear();

  return (
    <div
      className={`absolute left-0 right-0 h-10 bg-gray-100 border-gray-300 z-30 flex items-center overflow-hidden select-none ${
        position === 'top' ? 'top-0 border-b' : 'bottom-0 border-t'
      }`}
      onMouseDown={onMouseDown}
      onMouseMove={onMouseMove}
      onMouseUp={onMouseUp}
      onMouseLeave={onMouseLeave}
    >
      <div className="relative h-full flex items-center pointer-events-none w-full">
        {yearLabels.map(({ year, screenX }) => {
          const isCurrentYear = year === currentYear;
          const isMajorYear = year % 100 === 0;
          
          return (
            <div
              key={`${position}-${year}`}
              className={`absolute text-xs font-medium transition-opacity ${
                isCurrentYear 
                  ? 'text-red-600 font-bold' 
                  : isMajorYear 
                    ? 'text-gray-800 font-semibold' 
                    : 'text-gray-600'
              }`}
              style={{
                left: screenX,
                transform: 'translateX(-50%)',
                fontSize: isCurrentYear ? '13px' : isMajorYear ? '12px' : '11px',
                zIndex: isCurrentYear ? 20 : isMajorYear ? 15 : 10,
              }}
              title={`${formatYear(year)}${isCurrentYear ? ' (現在)' : ''}`}
            >
              {formatYear(year)}
            </div>
          );
        })}
      </div>
      
      {/* デバッグ情報（開発時のみ表示） */}
      {process.env.NODE_ENV === 'development' && (
        <div className="absolute right-2 top-1 text-xs text-gray-500 pointer-events-none">
          {coordinateSystem.getDebugInfo()}
        </div>
      )}
    </div>
  );
};

export default YearAxis;