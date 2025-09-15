// 年表タブ完成のための types/index.ts

import type { Event, Timeline } from './AppTypes';

// AppTypes.tsから必要な型をre-export
export type {
  Event,
  Timeline, 
  TimelineEventOverride,
  AppMode,
  TabType,
  AppState
} from './AppTypes';

// 定数もre-export
export { AVAILABLE_TABS } from './AppTypes';

// 年表タブで使用される追加型定義
export interface EventPosition {
  x: number;
  y: number;
  tier: number;
}

export interface EventGroup {
  id: string;
  events: Event[];
  position: EventPosition;
  color: string;
  isExpanded?: boolean;
}

export interface DateRange {
  min: number;
  max: number;
}

export interface TimelineViewState {
  canvasOffset: { x: number; y: number };
  zoomLevel: number;
  expandedGroups: Set<string>;
}

// ユーティリティ型
export type EventWithTimeline = {
  event: Event;
  timeline: Timeline | null;
  hasTimeline: boolean;
  position?: EventPosition;
  timelineColor?: string;
};