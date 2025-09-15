import { Event, EventGroup } from '@/types';

// イベントが重なっているかを判定する関数
export const areEventsOverlapping = (
  event1: { x: number; y: number },
  event2: { x: number; y: number },
  cardWidth: number = 160,
  cardHeight: number = 28,
  zoomLevel: number = 1
): boolean => {
  const scaledWidth = cardWidth / zoomLevel;
  const scaledHeight = cardHeight / zoomLevel;
  const minDistance = Math.max(scaledWidth * 0.8, 80); // 最小距離

  const distance = Math.sqrt(
    Math.pow(event1.x - event2.x, 2) + Math.pow(event1.y - event2.y, 2)
  );

  return distance < minDistance;
};

// イベントをグループ化する関数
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

    // 他のイベントと重なりを検査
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
      // グループを作成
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