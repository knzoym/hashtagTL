// src/components/timeline/hooks/useTimelineData.ts
// 未分類イベント対応版

import { useMemo, useEffect, useState } from 'react';
import { useAppContext } from '@/context/AppContext';
import { Event, Timeline } from '@/types';
import coordinateSystem from '../utils/coordinateSystem';
import { getTimelineColor } from '../utils/renderUtils';

interface TimelineEventData {
  event: Event;
  screenX: number;      // 画面上のX座標（動的計算）
  baseY: number;        // 基本Y座標
  timeline: Timeline | null;
  color: string;
}

interface TimelineGroup {
  timeline: Timeline;
  events: TimelineEventData[];
  baseY: number;
  color: string;
}

interface TimelineData {
  timelineGroups: TimelineGroup[];
  unassignedEvents: TimelineEventData[];
  allEventData: TimelineEventData[];
  visibleYearRange: { start: number; end: number };
}

// タグマッチング関数（OR条件）
function matchesTimeline(event: Event, timeline: Timeline): boolean {
  return timeline.tags.some(tag => event.hashtags.includes(tag));
}

export const useTimelineData = (): TimelineData => {
  const { events, timelines } = useAppContext();
  
  // ズーム・パン変更を検知するための状態
  const [lastZoom, setLastZoom] = useState(coordinateSystem.getZoomLevel());
  const [lastPan, setLastPan] = useState(coordinateSystem.getPanOffset());
  const [updateTrigger, setUpdateTrigger] = useState(0);
  
  // 座標変更を監視して再計算をトリガー
  useEffect(() => {
    const checkCoordinateChanges = () => {
      const currentZoom = coordinateSystem.getZoomLevel();
      const currentPan = coordinateSystem.getPanOffset();
      
      if (currentZoom !== lastZoom || currentPan.x !== lastPan.x || currentPan.y !== lastPan.y) {
        setLastZoom(currentZoom);
        setLastPan(currentPan);
        setUpdateTrigger(prev => prev + 1);
      }
    };
    
    // 高頻度での座標変更チェック（ズーム・パン中）
    const interval = setInterval(checkCoordinateChanges, 50);
    
    return () => clearInterval(interval);
  }, [lastZoom, lastPan]);

  // 座標計算とデータ処理（ズーム・パン変更で再計算される）
  const processedData = useMemo(() => {
    const timelineHeight = 120;
    
    // 1. 各年表のイベントグループを作成
    const timelineGroups: TimelineGroup[] = timelines.map((timeline, index) => {
      const matchingEvents = events.filter(event => matchesTimeline(event, timeline));
      const color = getTimelineColor(timeline.id);
      const baseY = index * timelineHeight + 60;

      const eventsWithPosition: TimelineEventData[] = matchingEvents.map(event => ({
        event,
        screenX: coordinateSystem.yearToScreenX(event.date_year), // リアルタイム計算
        baseY,
        timeline,
        color
      }));

      return {
        timeline,
        events: eventsWithPosition,
        baseY,
        color
      };
    });

    // 2. 未分類イベント
    const assignedEventIds = new Set(
      timelineGroups.flatMap(group => group.events.map(item => item.event.id))
    );

    const unassignedBaseY = timelines.length * timelineHeight + 60;
    const unassignedEvents: TimelineEventData[] = events
      .filter(event => !assignedEventIds.has(event.id))
      .map(event => ({
        event,
        screenX: coordinateSystem.yearToScreenX(event.date_year), // リアルタイム計算
        baseY: unassignedBaseY,
        timeline: null,
        color: '#9ca3af'
      }));

    // 3. 全イベントデータの統合
    const allEventData: TimelineEventData[] = [
      ...timelineGroups.flatMap(group => group.events),
      ...unassignedEvents
    ];

    // 4. 現在表示中の年範囲を計算
    const visibleStartYear = coordinateSystem.screenXToYear(0);
    const visibleEndYear = coordinateSystem.screenXToYear(1200);

    return {
      timelineGroups,
      unassignedEvents,
      allEventData,
      visibleYearRange: {
        start: Math.floor(visibleStartYear),
        end: Math.ceil(visibleEndYear)
      }
    };
  }, [events, timelines, updateTrigger]); // updateTriggerで座標変更時に再計算

  return processedData;
};

// アクション関数
export const useTimelineActions = () => {
  const { setSearchQuery, setHighlightedEvents } = useAppContext();

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    if (query.trim()) {
      // TODO: 検索処理
    } else {
      setHighlightedEvents([]);
    }
  };

  const handleCreateTimeline = () => {
    console.log('Creating new timeline...');
  };

  const handleAddEvent = () => {
    console.log('Adding new event...');
  };

  const handleTagClick = (tag: string) => {
    setSearchQuery(tag);
    handleSearch(tag);
  };

  const handleNavigateToYear = (year: number) => {
    coordinateSystem.centerOnYear(year, 600);
  };

  return {
    handleSearch,
    handleCreateTimeline,
    handleAddEvent,
    handleTagClick,
    handleNavigateToYear
  };
};