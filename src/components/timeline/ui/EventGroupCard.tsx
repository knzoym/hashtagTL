'use client';

import React, { useState } from 'react';
import { Event, EventGroup } from '@/types';

interface EventGroupCardProps {
  group: EventGroup;
  zoomLevel: number;
  onClick: () => void;
  onEventClick: (eventId: string) => void;
  onExpandToggle: (groupId: string) => void;
}

const EventGroupCard: React.FC<EventGroupCardProps> = ({
  group,
  zoomLevel,
  onClick,
  onEventClick,
  onExpandToggle
}) => {
  const [isHovered, setIsHovered] = useState(false);

  const cardWidth = Math.max(180 * zoomLevel, 100);
  const cardHeight = group.isExpanded 
    ? Math.max(40 + group.events.length * 32 * zoomLevel, 80)
    : Math.max(40 * zoomLevel, 30);
  const fontSize = Math.max(12 * zoomLevel, 8);

  return (
    <div
      className="absolute no-pan bg-white border-2 rounded-lg shadow-md cursor-pointer transition-all duration-200 hover:shadow-lg hover:z-50"
      style={{
        left: group.position.x,
        top: group.position.y,
        width: cardWidth,
        height: cardHeight,
        borderColor: group.color,
        zIndex: group.isExpanded ? 70 : 60,
        opacity: zoomLevel < 0.5 ? 0.8 : 1,
      }}
      onClick={onClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Group Header */}
      <div 
        className="flex items-center justify-between p-2 border-b border-gray-200"
        style={{ borderColor: group.color + '40' }}
      >
        <div className="flex items-center space-x-2">
          <div
            className="w-3 h-3 rounded-full"
            style={{ backgroundColor: group.color }}
          />
          <span
            className="font-medium text-gray-800"
            style={{ fontSize: `${fontSize}px` }}
          >
            グループ ({group.events.length}件)
          </span>
        </div>
        
        <button
          onClick={(e) => {
            e.stopPropagation();
            onExpandToggle(group.id);
          }}
          className="text-gray-500 hover:text-gray-700 transition-colors"
          style={{ fontSize: `${fontSize}px` }}
        >
          {group.isExpanded ? '▼' : '▶'}
        </button>
      </div>

      {/* Group Content */}
      <div className="p-2">
        {!group.isExpanded ? (
          /* Collapsed View */
          <div>
            <div
              className="text-gray-600 truncate mb-1"
              style={{ fontSize: `${fontSize * 0.9}px` }}
            >
              {group.events[0]?.title}
            </div>
            {group.events.length > 1 && (
              <div
                className="text-gray-400"
                style={{ fontSize: `${fontSize * 0.8}px` }}
              >
                他 {group.events.length - 1}件
              </div>
            )}
          </div>
        ) : (
          /* Expanded View */
          <div className="space-y-1">
            {group.events.map((event, index) => (
              <div
                key={event.id}
                className="flex items-center justify-between p-1 rounded hover:bg-gray-50 cursor-pointer"
                onClick={(e) => {
                  e.stopPropagation();
                  onEventClick(event.id);
                }}
              >
                <div className="flex-1 min-w-0">
                  <div
                    className="font-medium text-gray-800 truncate"
                    style={{ fontSize: `${fontSize * 0.85}px` }}
                  >
                    {event.title}
                  </div>
                  <div
                    className="text-gray-500 truncate"
                    style={{ fontSize: `${fontSize * 0.75}px` }}
                  >
                    {event.date_display || `${event.date_year}年`}
                  </div>
                </div>
                
                <div className="ml-2 flex items-center space-x-1">
                  {event.hashtags.slice(0, 2).map((tag, tagIndex) => (
                    <span
                      key={tagIndex}
                      className="px-1 py-0.5 text-xs bg-blue-100 text-blue-700 rounded"
                      style={{ fontSize: `${fontSize * 0.7}px` }}
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Hover Tooltip */}
      {isHovered && !group.isExpanded && zoomLevel > 0.6 && (
        <div className="absolute bottom-full left-0 mb-2 p-2 bg-black text-white text-xs rounded shadow-lg z-80 max-w-xs">
          <div className="font-medium mb-1">グループの内容:</div>
          {group.events.slice(0, 3).map((event, index) => (
            <div key={event.id} className="truncate">
              • {event.title} ({event.date_year}年)
            </div>
          ))}
          {group.events.length > 3 && (
            <div className="text-gray-300">
              ...他 {group.events.length - 3}件
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default EventGroupCard;