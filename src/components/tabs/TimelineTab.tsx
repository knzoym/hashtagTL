import React from 'react';
import { useAppContext } from '@/context/AppContext';
import SearchPanel from '../timeline/ui/SearchPanel';
import AddEventFAB from '../timeline/ui/AddEventFAB';
import EventLayer from '../timeline/layers/EventLayer';
import TimelineLayer from '../timeline/layers/TimelineLayer';
import YearAxis from '../timeline/canvas/YearAxis';
import GridLines from '../timeline/canvas/GridLines';
import CanvasControls from '../timeline/canvas/CanvasControls';
import { useTimelineData, useTimelineActions } from '../timeline/hooks/useTimelineData';
import { useTimelineNavigation } from '../timeline/hooks/useTimelineNavigation';
import { getRelatedTags } from '../timeline/utils/renderUtils';

const TimelineTab: React.FC = () => {
  const { searchQuery } = useAppContext();
  
  // データフック
  const { timelineGroups, unassignedEvents, allEventData, dateRange } = useTimelineData();
  
  // アクションフック
  const {
    handleSearch,
    handleCreateTimeline,
    handleAddEvent,
    handleTagClick
  } = useTimelineActions();

  // ナビゲーション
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

  // 関連タグの計算
  const relatedTags = getRelatedTags(allEventData.map(item => item.event), searchQuery);

  const extendedDateRange = { min: -5000, max: 5000 };

  return (
    <div className="h-full flex flex-col bg-gray-50 relative">
      {/* Search Panel - Fixed position */}
      <div className="absolute top-4 left-4 z-40">
        <SearchPanel
          searchQuery={searchQuery}
          onSearchChange={handleSearch}
          onCreateTimeline={handleCreateTimeline}
          relatedTags={relatedTags}
          onTagClick={handleTagClick}
        />
      </div>

      {/* Add Event FAB - Fixed position */}
      <div className="absolute top-4 right-4 z-40">
        <AddEventFAB onClick={handleAddEvent} />
      </div>

      {/* Timeline Canvas */}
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
            timelines={timelineGroups.map(group => group.timeline)}
            canvasOffset={canvasOffset}
            zoomLevel={zoomLevel}
          />

          {/* Events Layer */}
          <EventLayer
            eventData={allEventData}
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

      {/* Bottom Status Bar */}
      <div className="bg-white border-t border-gray-200 px-4 py-2 flex-shrink-0">
        <div className="flex items-center justify-between text-sm text-gray-600">
          <div>
            表示中: {timelineGroups.length}年表, {allEventData.length}イベント 
            (未分類: {unassignedEvents.length}件)
          </div>
          <div className="flex items-center space-x-4">
            <span>期間: {dateRange.min}年 - {dateRange.max}年</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TimelineTab;