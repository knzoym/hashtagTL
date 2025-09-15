'use client';

import React, { useState } from 'react';
import { Event } from '@/types';

interface EventCardProps {
  event: Event;
  timelineColor: string;
  position: { x: number; y: number; tier: number };
  isHighlighted?: boolean;
  onClick: () => void;
  onDoubleClick: () => void;
  onDragStart?: (event: Event) => void;
  zoomLevel: number;
}

const EventCard: React.FC<EventCardProps> = ({
  event,
  timelineColor,
  position,
  isHighlighted = false,
  onClick,
  onDoubleClick,
  onDragStart,
  zoomLevel
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [dragTimeout, setDragTimeout] = useState<NodeJS.Timeout | null>(null);

  const handleMouseDown = (e: React.MouseEvent) => {
    if (onDragStart) {
      const timeout = setTimeout(() => {
        setIsDragging(true);
        onDragStart(event);
      }, 300);
      setDragTimeout(timeout);
    }
  };

  const handleMouseUp = () => {
    if (dragTimeout) {
      clearTimeout(dragTimeout);
      setDragTimeout(null);
    }
    setIsDragging(false);
  };

  const handleMouseLeave = () => {
    if (dragTimeout) {
      clearTimeout(dragTimeout);
      setDragTimeout(null);
    }
  };

  const cardWidth = Math.max(45, Math.min(160, event.title.length * 8 + 20));

  return (
    <>
      <div
        className={`absolute transition-all duration-200 cursor-pointer select-none ${
          isDragging ? 'scale-105 shadow-lg z-30' : 'hover:scale-105 hover:shadow-md hover:brightness-110 z-20'
        } ${isHighlighted ? 'ring-2 ring-green-400' : ''}`}
        style={{
          left: position.x - cardWidth / 2,
          top: position.y - 14,
          width: cardWidth,
          height: 28,
          backgroundColor: isHighlighted ? '#10b981' : timelineColor,
          color: isHighlighted ? 'white' : '#ffffff',
          borderRadius: '6px',
          border: `1px solid ${timelineColor}`,
          padding: '2px 6px',
          fontSize: '11px',
          fontWeight: '500',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          lineHeight: '1.2',
          // No transform needed - card is not affected by zoom
        }}
        onClick={onClick}
        onDoubleClick={onDoubleClick}
        onMouseDown={handleMouseDown}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseLeave}
        title={`${event.title} (${event.date_display || event.date_year + '年'})`}
      >
        <div className="truncate">
          {event.title}
        </div>

        {/* Year label */}
        <div
          className="absolute -top-3 left-1 text-xs opacity-75"
          style={{ color: timelineColor, fontSize: '9px' }}
        >
          {event.date_year}
        </div>
      </div>

      {/* Connection line for tier 1 and 3 */}
      {position.tier !== 2 && (
        <div
          className="absolute"
          style={{
            left: position.x - 1,
            top: position.tier === 1 ? position.y + 14 : position.y - 40,
            width: 2,
            height: 26,
            backgroundColor: timelineColor,
            opacity: 0.6,
            zIndex: 10,
            // No transform needed - line is not affected by zoom
          }}
        />
      )}
    </>
  );
};

export default EventCard;