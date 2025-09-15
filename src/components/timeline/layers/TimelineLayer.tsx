// src/components/timeline/layers/TimelineLayer.tsx
// 新しい座標システムを使った改良版

import React from 'react';
import { Timeline } from '@/types';
import { useAppContext } from '@/context/AppContext';
import TimelineCard from '../ui/TimelineCard';
import { getTimelineColor } from '../utils/renderUtils';

interface TimelineLayerProps {
  timelines: Timeline[];
}

const TimelineLayer: React.FC<TimelineLayerProps> = ({ timelines }) => {
  const { events } = useAppContext();

  return (
    <div className="absolute inset-0 pointer-events-none">
      {timelines.map((timeline, timelineIndex) => {
        const color = getTimelineColor(timeline.id);
        
        // 固定位置（左側に配置）
        const displayX = 10;
        const displayY = (timelineIndex * 120 + 60) - 40;

        // イベント数を計算（簡単なOR条件マッチング）
        const eventCount = events.filter(event => 
          timeline.tags.some(tag => event.hashtags.includes(tag))
        ).length;

        return (
          <div key={timeline.id} className="pointer-events-auto">
            <TimelineCard
              timeline={timeline}
              eventCount={eventCount}
              color={color}
              position={{ x: displayX, y: displayY }}
              isVisible={true}
              onToggleVisibility={() => {
                console.log('Timeline visibility toggle:', timeline.title);
              }}
              onDelete={() => {
                if (confirm(`年表「${timeline.title}」を削除しますか？`)) {
                  console.log('Delete timeline:', timeline.title);
                }
              }}
              onClick={() => {
                console.log('Timeline clicked:', timeline.title);
              }}
              zoomLevel={1} // UIサイズは固定
            />
          </div>
        );
      })}
    </div>
  );
};

export default TimelineLayer;