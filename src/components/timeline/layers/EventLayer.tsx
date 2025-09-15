// src/components/timeline/layers/EventLayer.tsx
// 新しい座標システムを使った改良版

import React, { useMemo, useState } from 'react';
import { useAppContext } from '@/context/AppContext';
import EventCard from '../ui/EventCard';
import EventGroupCard from '../ui/EventGroupCard';
import { EventGroup } from '@/types';

interface TimelineEventData {
  event: any;
  screenX: number;     // 画面上のX座標（すでに計算済み）
  baseY: number;       // 基本Y座標
  timeline: any;
  color: string;
}

interface EventLayerProps {
  eventData: TimelineEventData[];
  canvasHeight: number;
}

// 画面上での重なり判定（実際のカードサイズに基づく）
function areEventsOverlappingOnScreen(
  event1: { screenX: number; baseY: number },
  event2: { screenX: number; baseY: number },
  zoomLevel: number
): boolean {
  // 同じ年表（baseY）でない場合は重ならない
  if (Math.abs(event1.baseY - event2.baseY) > 10) {
    return false;
  }
  
  // 実際のカードサイズを考慮
  const cardWidth = 160;  // EventCardの実際の幅
  const cardHeight = 28;  // EventCardの実際の高さ
  
  // X方向の重なり判定（カード幅の半分ずつで判定）
  const xDistance = Math.abs(event1.screenX - event2.screenX);
  const xOverlap = xDistance < cardWidth;
  
  // Y方向の重なり判定（高さを考慮）
  const yDistance = Math.abs(event1.baseY - event2.baseY);
  const yOverlap = yDistance < cardHeight;
  
  return xOverlap && yOverlap;
}

// 重なりグループ化（同じ年表内のみ）
function groupOverlappingEvents(
  events: TimelineEventData[]
): { groups: EventGroup[]; ungroupedEvents: TimelineEventData[] } {
  const groups: EventGroup[] = [];
  const processed: Set<string> = new Set();
  const ungroupedEvents: TimelineEventData[] = [];

  // 年表別にグループ分け
  const eventsByTimeline = events.reduce((acc, item) => {
    const timelineKey = item.timeline?.id || 'unassigned';
    if (!acc[timelineKey]) acc[timelineKey] = [];
    acc[timelineKey].push(item);
    return acc;
  }, {} as Record<string, TimelineEventData[]>);

  // 各年表内で重なり判定
  Object.entries(eventsByTimeline).forEach(([timelineKey, timelineEvents]) => {
    // X座標でソート（効率化）
    const sortedEvents = [...timelineEvents].sort((a, b) => a.screenX - b.screenX);
    
    for (const item of sortedEvents) {
      if (processed.has(item.event.id)) continue;

      const overlappingEvents = [item];
      processed.add(item.event.id);

      // 近接するイベントのみチェック（効率化）
      for (const otherItem of sortedEvents) {
        if (processed.has(otherItem.event.id)) continue;
        
        // X座標が離れすぎている場合はスキップ
        if (Math.abs(otherItem.screenX - item.screenX) > 300) continue;

        if (areEventsOverlappingOnScreen(item, otherItem, 1.0)) {
          overlappingEvents.push(otherItem);
          processed.add(otherItem.event.id);
        }
      }

      if (overlappingEvents.length > 1) {
        // 安定したグループID
        const sortedEventIds = overlappingEvents
          .map(e => e.event.id)
          .sort()
          .join('-');
        const stableGroupId = `group-${timelineKey}-${sortedEventIds.slice(0, 12)}`;

        // グループの代表位置（最初のイベント位置）
        const representativeEvent = overlappingEvents[0];
        
        groups.push({
          id: stableGroupId,
          events: overlappingEvents.map(e => e.event),
          position: { 
            x: representativeEvent.screenX, 
            y: representativeEvent.baseY, 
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
  canvasHeight
}) => {
  const { 
    selectedEventId, 
    setSelectedEventId, 
    highlightedEvents 
  } = useAppContext();
  
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set());

  // 重なり判定とグループ化（効率的な実装）
  const { groups, ungroupedEvents } = useMemo(() => {
    // 画面外のイベントは除外（パフォーマンス向上）
    const visibleEvents = eventData.filter(item => 
      item.screenX >= -200 && item.screenX <= 1400 // 画面範囲＋余裕
    );
    
    return groupOverlappingEvents(visibleEvents);
  }, [eventData]);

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
      style={{ height: canvasHeight }}
    >
      {/* グループ化されたイベント */}
      {groupsWithExpandedState.map(group => (
        <div key={group.id} className="pointer-events-auto">
          <EventGroupCard
            group={group}
            zoomLevel={1} // UIサイズは固定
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
      ))}

      {/* 個別のイベント */}
      {ungroupedEvents.map((item) => (
        <div 
          key={`${item.event.id}-${item.timeline?.id || 'unassigned'}`} 
          className="pointer-events-auto"
        >
          <EventCard
            event={item.event}
            timelineColor={item.color}
            position={{ 
              x: item.screenX, 
              y: item.baseY, 
              tier: 1 
            }}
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
            zoomLevel={1} // UIサイズは固定
          />
        </div>
      ))}
    </div>
  );
};

export default EventLayer;