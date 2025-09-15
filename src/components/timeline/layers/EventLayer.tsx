import React, { useMemo, useState } from 'react';
import { EventWithTimeline, DateRange, Timeline } from '@/types';
import { useAppContext } from '@/context/AppContext';
import EventCard from '../ui/EventCard';
import EventGroupCard from '../ui/EventGroupCard';
import { getTimelineColor } from '../utils/renderUtils';
import { groupOverlappingEvents } from '../utils/eventGrouping';
import { getYearX } from '../utils/positionCalculator';

interface EventLayerProps {
  events: EventWithTimeline[];
  timelines: Timeline[];
  dateRange: DateRange;
  canvasOffset: { x: number; y: number };
  zoomLevel: number;
  canvasSize: { width: number; height: number };
}

const EventLayer: React.FC<EventLayerProps> = ({
  events,
  timelines,
  dateRange,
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

  const eventsWithPositions = useMemo(() => {
    return events.map((item, eventIndex) => {
      let position;
      let timelineColor;

      if (item.hasTimeline && item.timeline) {
        const timelineIndex = timelines.findIndex(t => t.id === item.timeline?.id);
        if (timelineIndex === -1) return null;

        const eventX = getYearX(item.event.date_year, dateRange, canvasSize.width) * zoomLevel;
        position = {
          x: eventX,
          y: (timelineIndex * 120 + 60 + ((eventIndex % 3) - 1) * 40) * zoomLevel,
          tier: (eventIndex % 3) + 1
        };
        timelineColor = getTimelineColor(item.timeline.id);
      } else {
        // Unassigned events at fixed vertical position
        const eventX = getYearX(item.event.date_year, dateRange, canvasSize.width) * zoomLevel;
        
        // Count events at same year for vertical positioning
        const sameYearEvents = events.filter(e => 
          !e.hasTimeline && e.event.date_year === item.event.date_year
        );
        const eventIndexInYear = sameYearEvents.findIndex(e => e.event.id === item.event.id);

        position = {
          x: eventX,
          y: (340 + ((eventIndexInYear % 3) - 1) * 40) * zoomLevel,
          tier: (eventIndexInYear % 3) + 1
        };
        timelineColor = '#9ca3af'; // Gray color for unassigned events
      }

      return { ...item, position, timelineColor };
    }).filter(Boolean);
  }, [events, timelines, dateRange, zoomLevel, canvasSize]);

  // Group overlapping events
  const { groups, ungroupedEvents } = useMemo(() => {
    return groupOverlappingEvents(eventsWithPositions, 1);
  }, [eventsWithPositions]);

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

  return (
    <div
      className="absolute inset-0 pointer-events-none"
      style={{
        transform: `translate(${canvasOffset.x}px, ${canvasOffset.y}px)`,
        transformOrigin: 'top left',
        width: canvasSize.width * 5,
        height: '150%',
      }}
    >
      {/* Grouped events */}
      {groups.map(group => {
        const groupWithExpanded = { ...group, isExpanded: expandedGroups.has(group.id) };
        return (
          <div key={group.id} className="pointer-events-auto">
            <EventGroupCard
              group={groupWithExpanded}
              zoomLevel={1}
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

      {/* Individual ungrouped events */}
      {ungroupedEvents.map((item) => (
        <div key={`${item.event.id}-${item.timeline?.id || 'unassigned'}`} className="pointer-events-auto">
          <EventCard
            event={item.event}
            timelineColor={item.timelineColor}
            position={item.position}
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
            zoomLevel={1}
          />
        </div>
      ))}
    </div>
  );
};

export default EventLayer;