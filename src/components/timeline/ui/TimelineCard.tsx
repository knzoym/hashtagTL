'use client';

import React from 'react';
import { Timeline } from '@/types';

interface TimelineCardProps {
  timeline: Timeline;
  eventCount: number;
  color: string;
  position: { x: number; y: number };
  isVisible: boolean;
  onToggleVisibility: () => void;
  onDelete: () => void;
  onClick: () => void;
  zoomLevel: number;
}

const TimelineCard: React.FC<TimelineCardProps> = ({
  timeline,
  eventCount,
  color,
  position,
  isVisible,
  onToggleVisibility,
  onDelete,
  onClick,
  zoomLevel
}) => {
  return (
    <div
      className="absolute bg-white rounded-lg shadow-md border border-gray-200 p-3 cursor-pointer hover:shadow-lg hover:border-gray-300 transition-all duration-200 z-30"
      style={{
        left: position.x,
        top: position.y,
        width: 180,
        minHeight: 80,
        // No transform needed - card is not affected by zoom
      }}
      onClick={onClick}
    >
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-sm font-semibold text-gray-800 truncate flex-1 mr-2">
          {timeline.title}
        </h3>
        <div className="flex items-center space-x-1">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleVisibility();
            }}
            className={`px-2 py-1 text-xs rounded transition-colors ${
              isVisible 
                ? 'bg-green-100 text-green-700 hover:bg-green-200' 
                : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
            }`}
            title={isVisible ? '年表を非表示' : '年表を表示'}
          >
            {isVisible ? '👁️' : '👁️‍🗨️'}
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
            className="px-2 py-1 text-xs bg-red-100 text-red-700 rounded hover:bg-red-200 transition-colors"
            title="年表を削除"
          >
            🗑️
          </button>
        </div>
      </div>

      <div className="mb-2">
        <div className="flex items-center space-x-2">
          <div
            className="w-4 h-4 rounded"
            style={{ backgroundColor: color }}
            title="年表カラー"
          />
          <span className="text-xs text-gray-600">
            {eventCount}件のイベント
          </span>
        </div>
      </div>

      {timeline.description && (
        <p className="text-xs text-gray-500 mb-2 line-clamp-2">
          {timeline.description}
        </p>
      )}

      <div className="mb-2">
        <div className="flex flex-wrap gap-1">
          {timeline.tags.slice(0, 3).map((tag, index) => (
            <span
              key={index}
              className="px-2 py-1 text-xs bg-blue-100 text-blue-700 rounded"
            >
              #{tag}
            </span>
          ))}
          {timeline.tags.length > 3 && (
            <span className="text-xs text-gray-400">
              +{timeline.tags.length - 3}
            </span>
          )}
        </div>
      </div>

      <div className="text-xs text-gray-400">
        <div className="flex items-center justify-between">
          <span>論理: {timeline.logic.mode}</span>
          <span>
            {timeline.date_range?.start_year && timeline.date_range?.end_year
              ? `${timeline.date_range.start_year}-${timeline.date_range.end_year}`
              : '全期間'
            }
          </span>
        </div>
      </div>
    </div>
  );
};

export default TimelineCard;