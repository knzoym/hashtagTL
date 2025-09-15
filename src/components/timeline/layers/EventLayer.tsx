import React, { useMemo, useState } from 'react';
import { useAppContext } from '@/context/AppContext';
import EventCard from '../ui/EventCard';
import EventGroupCard from '../ui/EventGroupCard';
import { EventGroup } from '@/types';

interface TimelineEventData {
  event: any;
  x: number; // 基本X座標
  y: number; // 基本Y座標
  timeline: any;
  color: string;
}

interface EventWithDisplayPosition extends TimelineEventData {
  displayX: number; // 表示X座標
  displayY: number; // 表示Y座標
}

interface EventLayerProps {
  eventData: TimelineEventData[];
  canvasOffset: { x: number; y: number };
  zoomLevel: number;
  canvasSize: { width: number; height: number };
}

// 表示座標での重なり判定（ズームレベルに応じて閾値調整）
function areEventsOverlappingDisplay(
  event1: { displayX: number; displayY: number },
  event2: { displayX: number; displayY: number },
  zoomLevel: number
): boolean {
  // より安定した閾値計算
  const baseDistance = 120; // 基本距離を大きめに
  const zoomFactor = Math.max(zoomLevel, 0.3); // 最小値を設定
  const minDistance = baseDistance / zoomFactor;
  
  const distance = Math.sqrt(
    Math.pow(event1.displayX - event2.displayX, 2) + 
    Math.pow(event1.displayY - event2.displayY, 2)
  );
  
  return distance < minDistance;
}

// 表示座標での重なりグループ化（同じY座標基準のイベントのみ）
function groupOverlappingEventsWithDisplayCoords(
  events: EventWithDisplayPosition[], 
  zoomLevel: number
): { groups: EventGroup[]; ungroupedEvents: EventWithDisplayPosition[] } {
  const groups: EventGroup[] = [];
  const processed: Set<string> = new Set();
  const ungroupedEvents: EventWithDisplayPosition[] = [];

  // 基本Y座標でグループ分け（同じ年表内のイベントのみ）
  const eventsByBaseY = events.reduce((acc, item) => {
    const yKey = Math.round(item.y); // 基本Y座標でグループ化
    if (!acc[yKey]) acc[yKey] = [];
    acc[yKey].push(item);
    return acc;
  }, {} as Record<number, EventWithDisplayPosition[]>);

  // 各Y座標グループ内で表示座標での重なり判定
  Object.entries(eventsByBaseY).forEach(([yKey, yGroupEvents]) => {
    for (const item of yGroupEvents) {
      if (processed.has(item.event.id)) continue;

      const overlappingEvents = [item];
      processed.add(item.event.id);

      // 同じ基本Y座標の他のイベントと表示座標で重なり検査
      for (const otherItem of yGroupEvents) {
        if (processed.has(otherItem.event.id)) continue;

        if (areEventsOverlappingDisplay(item, otherItem, zoomLevel)) {
          overlappingEvents.push(otherItem);
          processed.add(otherItem.event.id);
        }
      }

      if (overlappingEvents.length > 1) {
        // 安定したグループID生成（イベントIDをソートして結合）
        const sortedEventIds = overlappingEvents
          .map(e => e.event.id)
          .sort()
          .join('-');
        const stableGroupId = `group-y${yKey}-${sortedEventIds.slice(0, 8)}`;

        // グループの代表位置（最初のイベントの位置を基準）
        const representativeEvent = overlappingEvents[0];
        
        groups.push({
          id: stableGroupId,
          events: overlappingEvents.map(e => e.event),
          position: { 
            x: representativeEvent.displayX, 
            y: representativeEvent.displayY, 
            tier: 1 
          },
          color: item.color,
          isExpanded: false
        });
      } else {
        ungroupedEvents.push(item);
      }
    }
  });

  return { groups, ungroupedEvents };
}

const EventLayer: React.FC<EventLayerProps> = ({
  eventData,
  canvasOffset,
  zoomLevel,
  canvasSize
}) => {
  const { 
    selectedEventId, 
    setSelectedEventId, 
    highlightedEvents 
  } = useAppContext();
  
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set());

  // 表示座標を計算（軽量な処理）
  const eventsWithDisplayPosition = useMemo(() => {
    return eventData.map(item => ({
      ...item,
      displayX: (item.x * zoomLevel) + canvasOffset.x,
      displayY: (item.y * zoomLevel) + canvasOffset.y,
    }));
  }, [eventData, canvasOffset.x, canvasOffset.y, zoomLevel]);

  // 重なり判定（描画直前、実際の表示座標で判定）
  const { groups, ungroupedEvents } = useMemo(() => {
    return groupOverlappingEventsWithDisplayCoords(eventsWithDisplayPosition, zoomLevel);
  }, [eventsWithDisplayPosition, zoomLevel]);

  const handleGroupExpandToggle = (groupId: string) => {
    setExpandedGroups(prev => {
      const newSet = new Set(prev);
      if (newSet.has(groupId)) {
        newSet.delete(groupId);
      } else {
        newSet.add(groupId);
      }
      return newSet;
    });
  };

  // 展開状態をグループと統合
  const groupsWithExpandedState = useMemo(() => {
    return groups.map(group => ({
      ...group,
      isExpanded: expandedGroups.has(group.id)
    }));
  }, [groups, expandedGroups]);

  return (
    <div
      className="absolute inset-0 pointer-events-none"
      style={{
        width: canvasSize.width * 5,
        height: '150%',
      }}
    >
      {/* グループ化されたイベント */}
      {groupsWithExpandedState.map(group => {
        return (
          <div key={group.id} className="pointer-events-auto">
            <EventGroupCard
              group={group}
              zoomLevel={1} // 描画サイズは固定
              onClick={() => {
                console.log('Group clicked:', group.events.map(e => e.title));
              }}
              onEventClick={(eventId) => {
                setSelectedEventId(eventId);
                console.log('Event from group clicked:', eventId);
              }}
              onExpandToggle={handleGroupExpandToggle}
            />
          </div>
        );
      })}

      {/* 個別のイベント */}
      {ungroupedEvents.map((item) => {
        return (
          <div key={`${item.event.id}-${item.timeline?.id || 'unassigned'}`} className="pointer-events-auto">
            <EventCard
              event={item.event}
              timelineColor={item.color}
              position={{ x: item.displayX, y: item.displayY, tier: 1 }}
              isHighlighted={highlightedEvents.includes(item.event.id)}
              onClick={() => {
                setSelectedEventId(item.event.id);
                console.log('Event clicked:', item.event.title);
              }}
              onDoubleClick={() => {
                console.log('Event double-clicked for editing:', item.event.title);
              }}
              onDragStart={(event) => {
                console.log('Drag started for event:', event.title);
              }}
              zoomLevel={1} // 描画サイズは固定
            />
          </div>
        );
      })}
    </div>
  );
};

export default EventLayer;