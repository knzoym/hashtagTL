import React from 'react';
import { useAppContext } from '@/context/AppContext';
import TimelineCanvas from '../timeline/canvas/TimelineCanvas';
import SearchPanel from '../timeline/ui/SearchPanel';
import AddEventFAB from '../timeline/ui/AddEventFAB';
import { useTimelineData } from '../timeline/hooks/useTimelineData';
import { getRelatedTags } from '../timeline/utils/renderUtils';

const TimelineTab: React.FC = () => {
  const { searchQuery, setSearchQuery } = useAppContext();
  
  const {
    uniqueEvents,
    visibleTimelineObjects,
    dateRange,
    handleSearch,
    handleCreateTimeline,
    handleAddEvent,
    handleTagClick
  } = useTimelineData();

  const relatedTags = getRelatedTags(uniqueEvents.map(item => item.event), searchQuery);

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

      {/* Main Timeline Canvas */}
      <TimelineCanvas 
        events={uniqueEvents}
        timelines={visibleTimelineObjects}
        dateRange={dateRange}
      />

      {/* Bottom Status Bar */}
      <div className="bg-white border-t border-gray-200 px-4 py-2 flex-shrink-0">
        <div className="flex items-center justify-between text-sm text-gray-600">
          <div>
            表示中: {visibleTimelineObjects.length}年表, {uniqueEvents.length}イベント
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