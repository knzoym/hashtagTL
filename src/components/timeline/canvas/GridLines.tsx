// src/components/timeline/canvas/GridLines.tsx
// 新しい座標システムを使った改良版

import React from 'react';
import coordinateSystem from '../utils/coordinateSystem';

interface GridLinesProps {
  screenWidth: number;
  screenHeight: number;
}

const GridLines: React.FC<GridLinesProps> = ({
  screenWidth,
  screenHeight
}) => {
  // 座標システムからグリッド線を取得
  const gridLines = coordinateSystem.generateGridLines(screenWidth);
  const currentYear = new Date().getFullYear();

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {gridLines.map(({ year, screenX, isMainGrid }) => {
        const isCurrentYear = year === currentYear;
        
        // スタイルの決定
        let lineStyle: React.CSSProperties;
        
        if (isCurrentYear) {
          // 現在年：赤い太線
          lineStyle = {
            width: 3,
            backgroundColor: '#dc2626',
            opacity: 0.8,
            zIndex: 30,
          };
        } else if (isMainGrid) {
          // メイングリッド：濃いグレー
          lineStyle = {
            width: 2,
            backgroundColor: '#6b7280',
            opacity: 0.4,
            zIndex: 20,
          };
        } else {
          // サブグリッド：薄いグレー
          lineStyle = {
            width: 1,
            backgroundColor: '#e5e7eb',
            opacity: 0.3,
            zIndex: 10,
          };
        }

        return (
          <div
            key={`grid-${year}`}
            className="absolute top-0"
            style={{
              left: screenX,
              height: screenHeight,
              ...lineStyle,
            }}
            title={isCurrentYear ? `現在年: ${year}年` : `${year}年`}
          />
        );
      })}
    </div>
  );
};

export default GridLines;