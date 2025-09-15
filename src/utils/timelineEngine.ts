import { Event, Timeline, TimelineEventOverride } from '@/types';

// 年表エンジンクラス
export class TimelineEngine {
  /**
   * 年表の論理条件に基づいてイベントを評価
   */
  static evaluateTimelineLogic(timeline: Timeline, events: Event[]): Event[] {
    const { mode, expr } = timeline.logic;
    
    switch (mode) {
      case 'AND':
        return this.evaluateAND(timeline.tags, events);
      case 'OR':
        return this.evaluateOR(timeline.tags, events);
      case 'ADVANCED':
        return this.evaluateExpression(expr || '', timeline.tags, events);
      default:
        return [];
    }
  }

  /**
   * AND条件の評価 - すべてのタグを含むイベント
   */
  private static evaluateAND(tags: string[], events: Event[]): Event[] {
    return events.filter(event => 
      tags.every(tag => event.hashtags.includes(tag))
    );
  }

  /**
   * OR条件の評価 - いずれかのタグを含むイベント
   */
  private static evaluateOR(tags: string[], events: Event[]): Event[] {
    return events.filter(event => 
      tags.some(tag => event.hashtags.includes(tag))
    );
  }

  /**
   * ADVANCED条件の評価 - カスタム論理式
   * 例: "(#技術 AND #日本) OR (#経済 AND NOT #バブル)"
   */
  private static evaluateExpression(expr: string, availableTags: string[], events: Event[]): Event[] {
    if (!expr.trim()) return [];

    try {
      // 簡単な論理式パーサー（将来的にはより堅牢な実装に）
      return events.filter(event => this.evaluateExpressionForEvent(expr, event, availableTags));
    } catch (error) {
      console.error('Invalid expression:', expr, error);
      return [];
    }
  }

  /**
   * 単一イベントに対する論理式評価
   */
  private static evaluateExpressionForEvent(expr: string, event: Event, availableTags: string[]): boolean {
    let expression = expr;
    
    // タグを真偽値に置換
    availableTags.forEach(tag => {
      const hasTag = event.hashtags.includes(tag);
      const safeTag = tag.replace(/[^a-zA-Z0-9]/g, '_'); // 特殊文字をエスケープ
      expression = expression.replace(new RegExp(`#${tag.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'g'), hasTag.toString());
    });

    // 論理演算子を JavaScript の演算子に変換
    expression = expression
      .replace(/\bAND\b/g, '&&')
      .replace(/\bOR\b/g, '||')
      .replace(/\bNOT\b/g, '!');

    try {
      // 安全性のため、許可された文字のみを含むかチェック
      if (!/^[true\s\|\&\!\(\)false]+$/.test(expression)) {
        return false;
      }
      return Function(`"use strict"; return (${expression})`)();
    } catch {
      return false;
    }
  }

  /**
   * オーバーライド（仮登録・仮削除）を適用してイベントリストを調整
   */
  static applyOverrides(
    baseEvents: Event[], 
    allEvents: Event[], 
    overrides: TimelineEventOverride[]
  ): Event[] {
    const baseEventIds = new Set(baseEvents.map(e => e.id));
    const result = [...baseEvents];

    overrides.forEach(override => {
      const event = allEvents.find(e => e.id === override.event_id);
      if (!event) return;

      if (override.override === 'register' && !baseEventIds.has(event.id)) {
        // 仮登録: 条件に合わないイベントを強制追加
        result.push(event);
      } else if (override.override === 'hide' && baseEventIds.has(event.id)) {
        // 仮削除: 条件に合うイベントを除外
        const index = result.findIndex(e => e.id === event.id);
        if (index !== -1) {
          result.splice(index, 1);
        }
      }
    });

    return result;
  }

  /**
   * 日付範囲フィルターを適用
   */
  static applyDateRangeFilter(events: Event[], dateRange?: { start_year?: number; end_year?: number }): Event[] {
    if (!dateRange) return events;

    return events.filter(event => {
      const year = event.date_year;
      const afterStart = !dateRange.start_year || year >= dateRange.start_year;
      const beforeEnd = !dateRange.end_year || year <= dateRange.end_year;
      return afterStart && beforeEnd;
    });
  }

  /**
   * 完全な年表イベント取得（メイン関数）
   */
  static getEventsForTimeline(
    timeline: Timeline, 
    allEvents: Event[], 
    overrides: TimelineEventOverride[] = []
  ): Event[] {
    // 1. 基本的な論理条件でイベントを取得
    let events = this.evaluateTimelineLogic(timeline, allEvents);

    // 2. 日付範囲フィルターを適用
    events = this.applyDateRangeFilter(events, timeline.date_range);

    // 3. オーバーライド（仮登録・仮削除）を適用
    const timelineOverrides = overrides.filter(o => o.timeline_id === timeline.id);
    events = this.applyOverrides(events, allEvents, timelineOverrides);

    return events;
  }
}

// 既存の関数を新しいエンジンを使うように更新
export const getEventsForTimeline = (timeline: Timeline, events: Event[]): Event[] => {
  return TimelineEngine.getEventsForTimeline(timeline, events);
};

// 既存の関数はそのまま維持（後方互換性のため）
export const getTimelineColor = (timelineId: string): string => {
  const colors = [
    '#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6',
    '#06b6d4', '#f97316', '#84cc16', '#ec4899', '#6b7280',
  ];
  const index = parseInt(timelineId) % colors.length;
  return colors[index];
};

export const getEventYear = (event: Event): number => {
  return event.date_year;
};

export const sortEventsByDate = (events: Event[]): Event[] => {
  return [...events].sort((a, b) => {
    const aDate = new Date(a.date_year, (a.date_month || 1) - 1, a.date_day || 1);
    const bDate = new Date(b.date_year, (b.date_month || 1) - 1, b.date_day || 1);
    return aDate.getTime() - bDate.getTime();
  });
};

export const getDateRangeForEvents = (events: Event[]): { min: number; max: number } => {
  if (events.length === 0) return { min: 2020, max: 2024 };
  const years = events.map(event => event.date_year);
  return {
    min: Math.min(...years),
    max: Math.max(...years)
  };
};

export const calculateEventPosition = (
  event: Event,
  timelineIndex: number,
  eventIndex: number,
  yearRange: { min: number; max: number },
  canvasWidth: number
): { x: number; y: number; tier: number } => {
  const timelineHeight = 120;
  const baseY = timelineIndex * timelineHeight + 60;
  const yearSpan = yearRange.max - yearRange.min;
  const yearProgress = (event.date_year - yearRange.min) / yearSpan;
  const x = 200 + yearProgress * (canvasWidth - 400);
  const tier = (eventIndex % 3) + 1;
  const tierOffset = (tier - 2) * 40;
  const y = baseY + tierOffset;
  return { x, y, tier };
};

// グループ化関連の型定義と関数
export interface EventGroup {
  id: string;
  events: Event[];
  position: { x: number; y: number; tier: number };
  color: string;
  isExpanded?: boolean;
}

export const areEventsOverlapping = (
  event1: { x: number; y: number },
  event2: { x: number; y: number },
  cardWidth: number = 160,
  cardHeight: number = 28,
  zoomLevel: number = 1
): boolean => {
  const scaledWidth = cardWidth / zoomLevel;
  const scaledHeight = cardHeight / zoomLevel;
  const minDistance = Math.max(scaledWidth * 0.8, 80);
  const distance = Math.sqrt(
    Math.pow(event1.x - event2.x, 2) + Math.pow(event1.y - event2.y, 2)
  );
  return distance < minDistance;
};

export const groupOverlappingEvents = (
  events: Array<{
    event: Event;
    position: { x: number; y: number; tier: number };
    timelineColor: string;
    timeline?: any;
  }>,
  zoomLevel: number
): { groups: EventGroup[]; ungroupedEvents: typeof events } => {
  const groups: EventGroup[] = [];
  const processed: Set<string> = new Set();
  const ungroupedEvents = [];

  for (const item of events) {
    if (processed.has(item.event.id)) continue;

    const overlappingEvents = [item];
    processed.add(item.event.id);

    for (const otherItem of events) {
      if (processed.has(otherItem.event.id)) continue;

      const isOverlapping = areEventsOverlapping(
        item.position,
        otherItem.position,
        160,
        28,
        zoomLevel
      );

      if (isOverlapping) {
        overlappingEvents.push(otherItem);
        processed.add(otherItem.event.id);
      }
    }

    if (overlappingEvents.length > 1) {
      const centerX = overlappingEvents.reduce((sum, e) => sum + e.position.x, 0) / overlappingEvents.length;
      const centerY = overlappingEvents.reduce((sum, e) => sum + e.position.y, 0) / overlappingEvents.length;

      groups.push({
        id: `group-${groups.length + 1}`,
        events: overlappingEvents.map(e => e.event),
        position: { x: centerX, y: centerY, tier: item.position.tier },
        color: item.timelineColor,
        isExpanded: false
      });
    } else {
      ungroupedEvents.push(item);
    }
  }

  return { groups, ungroupedEvents };
};

export const getRelatedTags = (events: Event[], searchQuery: string = ''): string[] => {
  const allTags = new Set<string>();
  const queryLower = searchQuery.toLowerCase();

  events.forEach(event => {
    event.hashtags.forEach(tag => {
      if (!searchQuery ||
          tag.toLowerCase().includes(queryLower) ||
          event.title.toLowerCase().includes(queryLower)) {
        allTags.add(tag);
      }
    });
  });

  const tagCounts = Array.from(allTags).map(tag => ({
    tag,
    count: events.filter(event => event.hashtags.includes(tag)).length
  }));

  return tagCounts
    .sort((a, b) => b.count - a.count)
    .map(item => item.tag)
    .slice(0, 10);
};