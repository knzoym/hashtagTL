import React from 'react';
import { DateRange } from '@/types';
import { useMemo } from 'react';

interface GridLinesProps {
  dateRange: DateRange;
  canvasOffset: { x: number; y: number };
  zoomLevel: number;
  canvasSize: { width: number; height: number };
}

// 年から基本X座標を計算（ズーム適用前）
function getYearX(year: number, dateRange: DateRange, canvasWidth: number): number {
  const yearSpan = dateRange.max - dateRange.min;
  const progress = (year - dateRange.min) / yearSpan;
  return 150 + progress * (canvasWidth * 2);
}

const GridLines: React.FC<GridLinesProps> = ({
  dateRange,
  canvasOffset,
  zoomLevel,
  canvasSize
}) => {
  const yearSpan = dateRange.max - dateRange.min;
  
  // 表示するグリッド線を計算
  const gridLinesToShow = useMemo(() => {
    const gridLines = [];
    for (let i = Math.floor(yearSpan / 100) + 1, index = 0; index < i; index++) {
      const year = dateRange.min + index * 100;
      const currentYear = new Date().getFullYear();
      const isCurrentYear = year === currentYear;
      const isCentury = year % 100 === 0;
      const showGrid = (zoomLevel > 1.5 && isCentury) || isCurrentYear || (year % 500 === 0);

      if (showGrid) {
        gridLines.push({
          year,
          isCurrentYear,
          isCentury
        });
      }
    }
    return gridLines;
  }, [dateRange, yearSpan, zoomLevel]);

  // 各グリッド線の表示座標を計算
  const gridLinesWithPosition = useMemo(() => {
    return gridLinesToShow.map(({ year, isCurrentYear, isCentury }) => {
      const baseX = getYearX(year, dateRange, canvasSize.width);
      const displayX = (baseX * zoomLevel) + canvasOffset.x;
      
      return {
        year,
        displayX,
        isCurrentYear,
        isCentury,
        width: isCurrentYear ? 3 : isCentury ? 2 : 1,
        backgroundColor: isCurrentYear ? '#dc2626' : isCentury ? '#6b7280' : '#e5e7eb',
        opacity: isCurrentYear ? 0.8 : isCentury ? 0.4 : 0.2,
      };
    });
  }, [gridLinesToShow, dateRange, canvasSize.width, canvasOffset.x, zoomLevel]);

  return (
    <div
      className="absolute inset-0 pointer-events-none"
      style={{
        width: canvasSize.width * 5,
      }}
    >
      {gridLinesWithPosition.map(({ year, displayX, width, backgroundColor, opacity }) => (
        <div
          key={`grid-${year}`}
          className="absolute top-0 h-full"
          style={{
            left: displayX,
            width,
            backgroundColor,
            opacity,
          }}
        />
      ))}
    </div>
  );
};

export default GridLines;