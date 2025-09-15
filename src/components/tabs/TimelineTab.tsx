// src/components/tabs/TimelineTab.tsx
// 新しい座標システムを使った改良版

import React, { useEffect, useRef } from 'react';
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
  const canvasContainerRef = useRef<HTMLDivElement>(null);
  
  // データフック
  const { timelineGroups, unassignedEvents, allEventData, visibleYearRange } = useTimelineData();
  
  // アクションフック
  const {
    handleSearch,
    handleCreateTimeline,
    handleAddEvent,
    handleTagClick,
    handleNavigateToYear
  } = useTimelineActions();

  // ナビゲーション
  const {
    canvasRef,
    zoomLevel,
    canvasSize,
    isDragging,
    handleMouseDown,
    handleMouseMove,
    handleMouseUp,
    handleWheel,
    setZoomLevel,
    navigateToYear,
    resetView,
    getDebugInfo,
    getVisibleYearRange
  } = useTimelineNavigation();

  // キャンバスサイズの更新
  useEffect(() => {
    const updateCanvasSize = () => {
      if (canvasContainerRef.current) {
        const rect = canvasContainerRef.current.getBoundingClientRect();
        // 座標システムに画面サイズを通知（必要に応じて）
        console.log('Canvas size updated:', rect.width, rect.height);
      }
    };

    updateCanvasSize();
    window.addEventListener('resize', updateCanvasSize);
    return () => window.removeEventListener('resize', updateCanvasSize);
  }, []);

  // 関連タグの計算
  const relatedTags = getRelatedTags(allEventData.map(item => item.event), searchQuery);

  // 年表の高さ計算
  const totalTimelineHeight = Math.max(600, (timelineGroups.length + 1) * 120 + 200);

  // ズーム・パン状態の監視（デバッグ用）
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'r' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        resetView();
      }
      if (e.key === 'g' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        const year = prompt('移動したい年を入力してください:');
        if (year && !isNaN(Number(year))) {
          navigateToYear(Number(year));
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [resetView, navigateToYear]);

  return (
    <div className="h-full flex flex-col bg-gray-50 relative" ref={canvasContainerRef}>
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
      <div className="flex-1 relative overflow-hidden bg-gray-50" ref={canvasRef}>
        {/* Fixed Year Headers */}
        <YearAxis 
          position="top"
          screenWidth={canvasSize.width}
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
            screenWidth={canvasSize.width}
            screenHeight={totalTimelineHeight}
          />

          {/* Timeline Cards Layer */}
          <TimelineLayer
            timelines={timelineGroups.map(group => group.timeline)}
          />

          {/* Events Layer */}
          <EventLayer
            eventData={allEventData}
            canvasHeight={totalTimelineHeight}
          />
        </div>

        {/* Fixed Year Footer */}
        <YearAxis 
          position="bottom"
          screenWidth={canvasSize.width}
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
            <span>表示範囲: {visibleYearRange.start}年 - {visibleYearRange.end}年</span>
            <span className="text-xs font-mono">{getDebugInfo()}</span>
          </div>
        </div>
        
        {/* デバッグ操作（開発時のみ） */}
        {process.env.NODE_ENV === 'development' && (
          <div className="flex items-center space-x-2 mt-1 text-xs text-gray-500">
            <button 
              onClick={resetView}
              className="px-2 py-1 bg-gray-200 rounded hover:bg-gray-300"
            >
              初期表示 (Ctrl+R)
            </button>
            <button 
              onClick={() => navigateToYear(2000)}
              className="px-2 py-1 bg-gray-200 rounded hover:bg-gray-300"
            >
              2000年へ
            </button>
            <button 
              onClick={() => {
                const year = prompt('移動したい年:');
                if (year) navigateToYear(Number(year));
              }}
              className="px-2 py-1 bg-gray-200 rounded hover:bg-gray-300"
            >
              年移動 (Ctrl+G)
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default TimelineTab;