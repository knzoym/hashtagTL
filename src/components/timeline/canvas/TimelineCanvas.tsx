import React from 'react';
import { EventWithTimeline, DateRange, Timeline } from '@/types';
import YearAxis from './YearAxis';
import GridLines from './GridLines';
import CanvasControls from './CanvasControls';
import EventLayer from '../layers/EventLayer';
import TimelineLayer from '../layers/TimelineLayer';
import { useTimelineNavigation } from '../hooks/useTimelineNavigation';

interface TimelineCanvasProps {
  events: EventWithTimeline[];
  timelines: Timeline[];
  dateRange: DateRange;
}

const TimelineCanvas: React.FC<TimelineCanvasProps> = ({
  events,
  timelines,
  dateRange
}) => {
  const {
    canvasOffset,
    zoomLevel,
    canvasSize,
    setZoomLevel,
    handleMouseDown,
    handleMouseMove,
    handleMouseUp,
    handleWheel,
    isDragging
  } = useTimelineNavigation();

  const extendedDateRange = { min: -5000, max: 5000 };

  return (
    <div className="flex-1 relative overflow-hidden bg-gray-50">
      {/* Fixed Year Headers */}
      <YearAxis 
        position="top"
        dateRange={extendedDateRange}
        canvasOffset={canvasOffset}
        zoomLevel={zoomLevel}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      />

      {/* Main Canvas Area */}
      <div
        className={`absolute inset-0 ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
        style={{ top: 40, bottom: 40 }}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onWheel={handleWheel}
      >
        {/* Grid Lines Layer */}
        <GridLines
          dateRange={extendedDateRange}
          canvasOffset={canvasOffset}
          zoomLevel={zoomLevel}
          canvasSize={canvasSize}
        />

        {/* Timeline Cards Layer */}
        <TimelineLayer
          timelines={timelines}
          canvasOffset={canvasOffset}
          zoomLevel={zoomLevel}
        />

        {/* Events Layer */}
        <EventLayer
          events={events}
          timelines={timelines}
          dateRange={extendedDateRange}
          canvasOffset={canvasOffset}
          zoomLevel={zoomLevel}
          canvasSize={canvasSize}
        />
      </div>

      {/* Fixed Year Footer */}
      <YearAxis 
        position="bottom"
        dateRange={extendedDateRange}
        canvasOffset={canvasOffset}
        zoomLevel={zoomLevel}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      />

      {/* Canvas Controls */}
      <CanvasControls 
        zoomLevel={zoomLevel}
        onZoomChange={setZoomLevel}
      />
    </div>
  );
};

export default TimelineCanvas;