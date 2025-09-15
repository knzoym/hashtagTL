import React from 'react';
import { DateRange } from '@/types';
import { getYearX } from '../utils/positionCalculator';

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
  
  const years = [];
  for (let i = Math.floor(yearSpan / 100) + 1, index = 0; index < i; index++) {
    const year = dateRange.min + index * 100;
    years.push(year);
  }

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
      <div
        className="relative h-full flex items-center pointer-events-none"
        style={{
          transform: `translateX(${canvasOffset.x}px) scaleX(${zoomLevel})`,
          transformOrigin: 'left center',
          width: 2000 * 5
        }}
      >
        {years.map((year) => {
          const x = getYearX(year, dateRange, 2000);
          const isCurrentYear = year === new Date().getFullYear();
          const showYear = zoomLevel > 0.3 || Math.abs(year) % 100 === 0 || year === 0;

          if (!showYear) return null;

          return (
            <div
              key={`${position}-${year}`}
              className={`absolute text-xs font-medium ${
                isCurrentYear ? 'text-red-600 font-bold' : 'text-gray-700'
              }`}
              style={{
                left: x,
                transform: `translateX(-50%) scaleX(${1/zoomLevel})`,
                transformOrigin: 'center'
              }}
            >
              {year === 0 ? 'AD 0' : year < 0 ? `BC ${Math.abs(year)}` : year}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default YearAxis;