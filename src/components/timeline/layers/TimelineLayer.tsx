import React from 'react';
import { useMemo } from 'react';
import { Timeline } from '@/types';
import { useAppContext } from '@/context/AppContext';
import TimelineCard from '../ui/TimelineCard';
import { getTimelineColor } from '../utils/renderUtils';

interface TimelineLayerProps {
  timelines: Timeline[];
  canvasOffset: { x: number; y: number };
  zoomLevel: number;
}

const TimelineLayer: React.FC<TimelineLayerProps> = ({
  timelines,
  canvasOffset,
  zoomLevel
}) => {
  const { events } = useAppContext();

  // 表示座標を計算（軽量な処理）
  const timelinesWithDisplayPosition = useMemo(() => {
    return timelines.map((timeline, timelineIndex) => {
      const color = getTimelineColor(timeline.id);
      
      // 基本座標
      const baseX = 10;
      const baseY = (timelineIndex * 120 + 60) - 40;
      
      // 表示位置計算
      const displayX = (baseX * zoomLevel) + canvasOffset.x;
      const displayY = (baseY * zoomLevel) + canvasOffset.y;

      // イベント数を計算（簡単なOR条件マッチング）
      const eventCount = events.filter(event => 
        timeline.tags.some(tag => event.hashtags.includes(tag))
      ).length;

      return {
        timeline,
        eventCount,
        color,
        displayPosition: { x: displayX, y: displayY }
      };
    });
  }, [timelines, canvasOffset.x, canvasOffset.y, zoomLevel, events]);

  return (
    <div
      className="absolute inset-0 pointer-events-none"
      style={{
        width: 2000 * 5,
        height: '150%',
      }}
    >
      {timelinesWithDisplayPosition.map(({ timeline, eventCount, color, displayPosition }) => (
        <div key={timeline.id} className="pointer-events-auto">
          <TimelineCard
            timeline={timeline}
            eventCount={eventCount}
            color={color}
            position={displayPosition}
            isVisible={true} // 常に表示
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
            zoomLevel={1} // 描画サイズは固定
          />
        </div>
      ))}
    </div>
  );
};

export default TimelineLayer;