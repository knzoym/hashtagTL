import { Event } from '@/types';

/**
 * 年表専用の色管理
 */
export const getTimelineColor = (timelineId: string): string => {
  const colors = [
    '#3b82f6', // blue
    '#ef4444', // red
    '#10b981', // green
    '#f59e0b', // yellow
    '#8b5cf6', // purple
    '#06b6d4', // cyan
    '#f97316', // orange
    '#84cc16', // lime
    '#ec4899', // pink
    '#6b7280', // gray
  ];

  const index = parseInt(timelineId) % colors.length;
  return colors[index];
};

/**
 * イベントのハイライト状態に応じたスタイルを生成
 */
export const getEventCardStyle = (
  isHighlighted: boolean,
  isSelected: boolean,
  timelineColor: string,
  zoomLevel: number
) => {
  const baseStyle = {
    backgroundColor: isHighlighted ? '#fef3c7' : '#ffffff',
    borderColor: isSelected ? '#3b82f6' : timelineColor,
    borderWidth: isSelected ? 3 : 2,
    borderStyle: 'solid',
    opacity: zoomLevel < 0.5 ? 0.8 : 1,
    transform: `scale(${Math.max(zoomLevel, 0.3)})`,
    transformOrigin: 'center',
  };

  return baseStyle;
};

/**
 * 関連タグを計算する関数（Timeline専用版）
 */
export const getRelatedTags = (events: Event[], searchQuery: string = ''): string[] => {
  const allTags = new Set<string>();
  const queryLower = searchQuery.toLowerCase();

  events.forEach(event => {
    event.hashtags.forEach(tag => {
      // 検索クエリがある場合は、関連するタグのみ表示
      if (!searchQuery ||
          tag.toLowerCase().includes(queryLower) ||
          event.title.toLowerCase().includes(queryLower)) {
        allTags.add(tag);
      }
    });
  });

  // タグの出現頻度でソート
  const tagCounts = Array.from(allTags).map(tag => ({
    tag,
    count: events.filter(event => event.hashtags.includes(tag)).length
  }));

  return tagCounts
    .sort((a, b) => b.count - a.count)
    .map(item => item.tag)
    .slice(0, 10); // 最大10個まで
};

/**
 * キャンバス上でのマウス座標を実際の座標に変換
 */
export const screenToCanvasCoordinates = (
  screenX: number,
  screenY: number,
  canvasOffset: { x: number; y: number },
  zoomLevel: number
): { x: number; y: number } => {
  return {
    x: (screenX - canvasOffset.x) / zoomLevel,
    y: (screenY - canvasOffset.y) / zoomLevel
  };
};

/**
 * 実際の座標をキャンバス上の座標に変換
 */
export const canvasToScreenCoordinates = (
  canvasX: number,
  canvasY: number,
  canvasOffset: { x: number; y: number },
  zoomLevel: number
): { x: number; y: number } => {
  return {
    x: canvasX * zoomLevel + canvasOffset.x,
    y: canvasY * zoomLevel + canvasOffset.y
  };
};

/**
 * デバッグ用の座標情報を文字列として生成
 */
export const getDebugInfo = (
  canvasOffset: { x: number; y: number },
  zoomLevel: number,
  eventsCount: number,
  timelinesCount: number
): string => {
  return [
    `Offset: (${Math.round(canvasOffset.x)}, ${Math.round(canvasOffset.y)})`,
    `Zoom: ${Math.round(zoomLevel * 100)}%`,
    `Events: ${eventsCount}`,
    `Timelines: ${timelinesCount}`
  ].join(' | ');
};