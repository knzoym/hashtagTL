import { useMemo } from 'react';
import { useAppContext } from '@/context/AppContext';
import { EventWithTimeline, DateRange } from '@/types';
import { TimelineEngine } from '@/utils/timelineEngine';
import { getDateRangeForEvents } from '@/utils/dateUtils';

export const useTimelineData = () => {
  const {
    events,
    timelines,
    visibleTimelines,
    timelineOverrides,
    setSearchQuery,
    setHighlightedEvents,
    searchQuery
  } = useAppContext();

  // Get visible timeline objects
  const visibleTimelineObjects = useMemo(() => 
    timelines.filter(t => visibleTimelines.includes(t.id)), 
    [timelines, visibleTimelines]
  );

  // Process events with timeline associations using new engine
  const uniqueEvents = useMemo(() => {
    // Get events that belong to visible timelines (with overrides applied)
    const timelineEvents = visibleTimelineObjects.flatMap(timeline => {
      const overridesForTimeline = timelineOverrides.filter(o => o.timeline_id === timeline.id);
      return TimelineEngine.getEventsForTimeline(timeline, events, overridesForTimeline).map(event => ({ 
        event, 
        timeline, 
        hasTimeline: true 
      }));
    });

    // Get unassigned events (events that don't belong to any visible timeline)
    const unassignedEvents = events.filter(event => {
      return !visibleTimelineObjects.some(timeline => {
        const overridesForTimeline = timelineOverrides.filter(o => o.timeline_id === timeline.id);
        return TimelineEngine.getEventsForTimeline(timeline, [event], overridesForTimeline).length > 0;
      });
    }).map(event => ({ 
      event, 
      timeline: null, 
      hasTimeline: false 
    }));

    // Combine and deduplicate
    const allEvents = [...timelineEvents, ...unassignedEvents];
    return Array.from(
      new Map(allEvents.map(item => 
        [`${item.event.id}-${item.timeline?.id || 'unassigned'}`, item]
      )).values()
    );
  }, [events, visibleTimelineObjects, timelineOverrides]);

  // Calculate date range
  const dateRange: DateRange = useMemo(() => 
    getDateRangeForEvents(uniqueEvents.map(item => item.event)),
    [uniqueEvents]
  );

  // Event handlers
  const handleSearch = (query: string) => {
    setSearchQuery(query);
    if (query.trim()) {
      const matching = uniqueEvents
        .filter(item =>
          item.event.title.toLowerCase().includes(query.toLowerCase()) ||
          item.event.hashtags.some(tag => tag.toLowerCase().includes(query.toLowerCase()))
        )
        .map(item => item.event.id);
      setHighlightedEvents(matching);
    } else {
      setHighlightedEvents([]);
    }
  };

  const handleTagClick = (tag: string) => {
    setSearchQuery(tag);
    handleSearch(tag);
  };

  const handleCreateTimeline = () => {
    console.log('Creating new timeline...');
    // TODO: 年表作成モーダルを開く
  };

  const handleAddEvent = () => {
    console.log('Adding new event...');
    // TODO: イベント追加モーダルを開く
  };

  return {
    uniqueEvents,
    visibleTimelineObjects,
    dateRange,
    handleSearch,
    handleCreateTimeline,
    handleAddEvent,
    handleTagClick
  };
};