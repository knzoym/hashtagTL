import React from 'react';
import { DateRange } from '@/types';
import { useMemo } from 'react';

interface YearAxisProps {
  position: 'top' | 'bottom';
  dateRange: DateRange;
  canvasOffset: { x: number; y: number };
  zoomLevel: number;
  onMouseDown: (e: React.MouseEvent) => void;
  onMouseMove: (e: React.MouseEvent) => void;
  onMouseUp: () => void;
  onMouseLeave: () => void;
}

// 年から基本X座標を計算（ズーム適用前）
function getYearX(year: number, dateRange: DateRange, canvasWidth: number): number {
  const yearSpan = dateRange.max - dateRange.min;
  const progress = (year - dateRange.min) / yearSpan;
  return 150 + progress * (canvasWidth * 2);
}

const YearAxis: React.FC<YearAxisProps> = ({
  position,
  dateRange,
  canvasOffset,
  zoomLevel,
  onMouseDown,
  onMouseMove,
  onMouseUp,
  onMouseLeave
}) => {
  const yearSpan = dateRange.max - dateRange.min;
  
  // 表示する年のリストを計算
  const yearsToShow = useMemo(() => {
    const years = [];
    for (let i = Math.floor(yearSpan / 100) + 1, index = 0; index < i; index++) {
      const year = dateRange.min + index * 100;
      const showYear = zoomLevel > 0.3 || Math.abs(year) % 100 === 0 || year === 0;
      if (showYear) {
        years.push(year);
      }
    }
    return years;
  }, [dateRange, yearSpan, zoomLevel]);

  // 各年の表示座標を計算
  const yearsWithPosition = useMemo(() => {
    return yearsToShow.map(year => {
      const baseX = getYearX(year, dateRange, 2000);
      const displayX = (baseX * zoomLevel) + canvasOffset.x;
      const isCurrentYear = year === new Date().getFullYear();
      
      return {
        year,
        displayX,
        isCurrentYear,
        label: year === 0 ? 'AD 0' : year < 0 ? `BC ${Math.abs(year)}` : year
      };
    });
  }, [yearsToShow, dateRange, canvasOffset.x, zoomLevel]);

  return (
    <div
      className={`absolute left-0 right-0 h-10 bg-gray-100 border-gray-300 z-30 flex items-center overflow-hidden ${
        position === 'top' ? 'top-0 border-b' : 'bottom-0 border-t'
      }`}
      onMouseDown={onMouseDown}
      onMouseMove={onMouseMove}
      onMouseUp={onMouseUp}
      onMouseLeave={onMouseLeave}
    >
      <div className="relative h-full flex items-center pointer-events-none">
        {yearsWithPosition.map(({ year, displayX, isCurrentYear, label }) => (
          <div
            key={`${position}-${year}`}
            className={`absolute text-xs font-medium ${
              isCurrentYear ? 'text-red-600 font-bold' : 'text-gray-700'
            }`}
            style={{
              left: displayX,
              transform: 'translateX(-50%)', // 中央寄せ
              fontSize: '12px' // 固定サイズ
            }}
          >
            {label}
          </div>
        ))}
      </div>
    </div>
  );
};

export default YearAxis;