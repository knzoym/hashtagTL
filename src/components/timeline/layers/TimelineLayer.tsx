import React from 'react';
import { Timeline } from '@/types';
import { useAppContext } from '@/context/AppContext';
import TimelineCard from '../ui/TimelineCard';
import { getTimelineColor } from '../utils/renderUtils';
import { TimelineEngine } from '@/utils/timelineEngine';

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
  const { 
    events, 
    visibleTimelines, 
    setVisibleTimelines,
    timelineOverrides
  } = useAppContext();

  // 安全なcanvasOffset処理
  const safeCanvasOffset = canvasOffset || { x: 0, y: 0 };
  const safeZoomLevel = zoomLevel || 1;

  const toggleTimelineVisibility = (timelineId: string) => {
    if (visibleTimelines.includes(timelineId)) {
      setVisibleTimelines(visibleTimelines.filter(id => id !== timelineId));
    } else {
      setVisibleTimelines([...visibleTimelines, timelineId]);
    }
  };

  return (
    <div
      className="absolute inset-0 pointer-events-none"
      style={{
        transform: `translate(${safeCanvasOffset.x}px, ${safeCanvasOffset.y}px)`,
        transformOrigin: 'top left',
        width: 2000 * 5,
        height: '150%',
      }}
    >
      {timelines.map((timeline, timelineIndex) => {
        const color = getTimelineColor(timeline.id);
        const y = (timelineIndex * 120 + 60) * safeZoomLevel;
        const overridesForTimeline = timelineOverrides.filter(o => o.timeline_id === timeline.id);
        const timelineEvents = TimelineEngine.getEventsForTimeline(timeline, events, overridesForTimeline);

        return (
          <div key={timeline.id} className="pointer-events-auto">
            <TimelineCard
              timeline={timeline as Timeline}
              eventCount={timelineEvents.length}
              color={color}
              position={{ x: 10 * safeZoomLevel, y: y - 40 * safeZoomLevel }}
              isVisible={visibleTimelines.includes(timeline.id)}
              onToggleVisibility={() => toggleTimelineVisibility(timeline.id)}
              onDelete={() => {
                if (confirm(`年表「${timeline.title}」を削除しますか？`)) {
                  toggleTimelineVisibility(timeline.id);
                }
              }}
              onClick={() => {
                console.log('Timeline clicked:', timeline.title);
              }}
              zoomLevel={1}
            />
          </div>
        );
      })}
    </div>
  );
};

export default TimelineLayer;