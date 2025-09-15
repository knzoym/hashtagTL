import React from 'react';
import { DateRange } from '@/types';
import { getYearX } from '../utils/positionCalculator';

interface GridLinesProps {
  dateRange: DateRange;
  canvasOffset: { x: number; y: number };
  zoomLevel: number;
  canvasSize: { width: number; height: number };
}

const GridLines: React.FC<GridLinesProps> = ({
  dateRange,
  canvasOffset,
  zoomLevel,
  canvasSize
}) => {
  const yearSpan = dateRange.max - dateRange.min;
  
  const gridLines = [];
  for (let i = Math.floor(yearSpan / 100) + 1, index = 0; index < i; index++) {
    const year = dateRange.min + index * 100;
    gridLines.push(year);
  }

  return (
    <div
      className="absolute inset-0 pointer-events-none"
      style={{
        transform: `translateX(${canvasOffset.x}px) scaleX(${zoomLevel})`,
        transformOrigin: 'left center',
        width: canvasSize.width * 5,
      }}
    >
      {gridLines.map((year) => {
        const x = getYearX(year, dateRange, canvasSize.width);
        const currentYear = new Date().getFullYear();
        const isCurrentYear = year === currentYear;
        const isCentury = year % 100 === 0;
        const showGrid = (zoomLevel > 1.5 && isCentury) || isCurrentYear || (year % 500 === 0);

        if (!showGrid) return null;

        return (
          <div
            key={`grid-${year}`}
            className="absolute top-0 h-full"
            style={{
              left: x,
              width: isCurrentYear ? 3 : isCentury ? 2 : 1,
              backgroundColor: isCurrentYear ? '#dc2626' : isCentury ? '#6b7280' : '#e5e7eb',
              opacity: isCurrentYear ? 0.8 : isCentury ? 0.4 : 0.2,
            }}
          />
        );
      })}
    </div>
  );
};

export default GridLines;