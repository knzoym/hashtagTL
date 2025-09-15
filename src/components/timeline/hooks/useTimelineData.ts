import { useMemo } from 'react';
import { useAppContext } from '@/context/AppContext';
import { Event, Timeline, DateRange } from '@/types';
import { getDateRangeForEvents } from '@/utils/dateUtils';
import { getTimelineColor } from '../utils/renderUtils';

interface TimelineEventData {
  event: Event;
  x: number;
  y: number;
  timeline: Timeline | null;
  color: string;
}

interface TimelineGroup {
  timeline: Timeline;
  events: TimelineEventData[];
  yBase: number;
  color: string;
}

interface TimelineData {
  timelineGroups: TimelineGroup[];
  unassignedEvents: TimelineEventData[];
  allEventData: TimelineEventData[];
  dateRange: DateRange;
}

// タグマッチング関数（OR条件）
function matchesTimeline(event: Event, timeline: Timeline): boolean {
  return timeline.tags.some(tag => event.hashtags.includes(tag));
}

// 年から X座標を計算
function getYearX(year: number, dateRange: DateRange, canvasWidth: number): number {
  const yearSpan = dateRange.max - dateRange.min;
  const progress = (year - dateRange.min) / yearSpan;
  return 150 + progress * (canvasWidth * 2);
}

export const useTimelineData = (): TimelineData => {
  const {
    events,
    timelines,
  } = useAppContext();

  // 日付範囲の計算
  const dateRange: DateRange = useMemo(() => 
    getDateRangeForEvents(events),
    [events]
  );

  // 基本座標のみ計算（ズーム・パン移動は考慮しない）
  const processedData = useMemo(() => {
    const canvasWidth = 2000;

    // 1. 各年表のイベントグループを作成
    const timelineGroups: TimelineGroup[] = timelines.map((timeline, index) => {
      const matchingEvents = events.filter(event => matchesTimeline(event, timeline));
      const color = getTimelineColor(timeline.id);
      const yBase = index * 120 + 60;

      const eventsWithPosition: TimelineEventData[] = matchingEvents.map(event => ({
        event,
        x: getYearX(event.date_year, dateRange, canvasWidth), // 基本X座標のみ
        y: yBase, // 基本Y座標のみ
        timeline,
        color
      }));

      return {
        timeline,
        events: eventsWithPosition,
        yBase,
        color
      };
    });

    // 2. 未分類イベント
    const assignedEventIds = new Set(
      timelineGroups.flatMap(group => group.events.map(item => item.event.id))
    );

    const unassignedEvents: TimelineEventData[] = events
      .filter(event => !assignedEventIds.has(event.id))
      .map(event => ({
        event,
        x: getYearX(event.date_year, dateRange, canvasWidth), // 基本X座標のみ
        y: 500, // 基本Y座標のみ
        timeline: null,
        color: '#9ca3af'
      }));

    // 3. 全イベントデータの統合
    const allEventData: TimelineEventData[] = [
      ...timelineGroups.flatMap(group => group.events),
      ...unassignedEvents
    ];

    return {
      timelineGroups,
      unassignedEvents,
      allEventData,
      dateRange
    };
  }, [events, timelines, dateRange]); // zoomLevel依存を削除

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

  return {
    handleSearch,
    handleCreateTimeline,
    handleAddEvent,
    handleTagClick
  };
};