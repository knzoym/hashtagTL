// src/components/timeline/hooks/useTimelineNavigation.ts
// 縦横両方向パン対応版

import { useState, useEffect, useRef, useCallback } from 'react';
import {
  yearToScreenX,
  screenXToYear,
  applyYOffset,
  screenYToBaseY,
  setZoom,
  setPan,
  getPanOffset,
  getZoomLevel,
  centerOnYear,
  resetView,
  getDebugInfo
} from '../utils/coordinateSystem';

export interface TimelineNavigationState {
  zoomLevel: number;
  canvasSize: { width: number; height: number };
  isDragging: boolean;
}

export const useTimelineNavigation = () => {
  const canvasRef = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<TimelineNavigationState>({
    zoomLevel: getZoomLevel(),
    canvasSize: { width: 1200, height: 800 },
    isDragging: false
  });
  
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [initialPanOffset, setInitialPanOffset] = useState({ x: 0, y: 0 });

  // 初期化：画面中央に現在年（2024年）を表示
  useEffect(() => {
    if (canvasRef.current) {
      const rect = canvasRef.current.getBoundingClientRect();
      setState(prev => ({ ...prev, canvasSize: { width: rect.width, height: rect.height } }));
      
      // 現在年を画面中央に配置
      const currentYear = new Date().getFullYear();
      centerOnYear(currentYear, rect.width / 2);
    }
  }, []);

  // ドラッグ開始
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    const target = e.target as HTMLElement;
    // no-panクラスの要素や入力要素ではドラッグを無効化
    if (target.closest('button, input, [role="button"], .no-pan')) {
      return;
    }

    setState(prev => ({ ...prev, isDragging: true }));
    setDragStart({ x: e.clientX, y: e.clientY });
    setInitialPanOffset(getPanOffset());
  }, []);

  // ドラッグ中（縦横両方向対応）
  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (state.isDragging) {
      const deltaX = e.clientX - dragStart.x;
      const deltaY = e.clientY - dragStart.y;
      
      const newPanOffsetX = initialPanOffset.x + deltaX;
      const newPanOffsetY = initialPanOffset.y + deltaY;
      
      setPan(newPanOffsetX, newPanOffsetY);
    }
  }, [state.isDragging, dragStart.x, dragStart.y, initialPanOffset]);

  // ドラッグ終了
  const handleMouseUp = useCallback(() => {
    setState(prev => ({ ...prev, isDragging: false }));
  }, []);

  // ホイールズーム（応答性を改善）
  const handleWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();

    // Shiftキーが押されている場合は縦スクロール
    if (e.shiftKey) {
      const panOffset = getPanOffset();
      setPan(panOffset.x, panOffset.y + e.deltaY);
      return;
    }

    // ズームレベルに応じてズーム速度を調整
    const currentZoom = getZoomLevel();
    let zoomDelta: number;
    
    if (currentZoom >= 2.0) {
      // 高ズーム時：細かく調整
      zoomDelta = e.deltaY > 0 ? -0.05 : 0.05;
    } else if (currentZoom >= 1.0) {
      // 標準ズーム時：標準速度
      zoomDelta = e.deltaY > 0 ? -0.1 : 0.1;
    } else if (currentZoom >= 0.5) {
      // 低ズーム時：やや速く
      zoomDelta = e.deltaY > 0 ? -0.15 : 0.15;
    } else {
      // 極低ズーム時：高速
      zoomDelta = e.deltaY > 0 ? -0.2 : 0.2;
    }

    const newZoom = Math.max(0.1, Math.min(10, currentZoom + zoomDelta));

    // マウス位置を焦点としてズーム
    const canvasContainer = e.currentTarget as HTMLElement;
    const rect = canvasContainer.getBoundingClientRect();
    const focusX = e.clientX - rect.left;

    setZoom(newZoom, focusX);
    setState(prev => ({ ...prev, zoomLevel: newZoom }));
  }, []);

  // ズームレベル設定（外部から）
  const setZoomLevel = useCallback((newZoom: number) => {
    const constrainedZoom = Math.max(0.1, Math.min(10, newZoom));
    setZoom(constrainedZoom);
    setState(prev => ({ ...prev, zoomLevel: constrainedZoom }));
  }, []);

  // 特定の年に移動
  const navigateToYear = useCallback((year: number) => {
    const centerX = state.canvasSize.width / 2;
    centerOnYear(year, centerX);
  }, [state.canvasSize.width]);

  // 初期位置にリセット
  const resetViewHandler = useCallback(() => {
    resetView();
    
    setTimeout(() => {
      const currentYear = new Date().getFullYear();
      const centerX = state.canvasSize.width / 2;
      centerOnYear(currentYear, centerX);
    }, 0);
    
    setState(prev => ({ ...prev, zoomLevel: getZoomLevel() }));
  }, [state.canvasSize.width]);

  // デバッグ情報取得
  const getDebugInfoHandler = useCallback(() => {
    return getDebugInfo();
  }, []);

  // 現在表示されている年の範囲を取得
  const getVisibleYearRange = useCallback(() => {
    const startYear = screenXToYear(0);
    const endYear = screenXToYear(state.canvasSize.width);
    return { start: Math.floor(startYear), end: Math.ceil(endYear) };
  }, [state.canvasSize.width]);

  return {
    // 参照
    canvasRef,
    
    // 状態
    zoomLevel: state.zoomLevel,
    canvasSize: state.canvasSize,
    isDragging: state.isDragging,
    
    // イベントハンドラー
    handleMouseDown,
    handleMouseMove,
    handleMouseUp,
    handleWheel,
    
    // 制御関数
    setZoomLevel,
    navigateToYear,
    resetView: resetViewHandler,
    
    // ユーティリティ
    getDebugInfo: getDebugInfoHandler,
    getVisibleYearRange,
    
    // 座標変換（縦方向パン対応）
    yearToScreenX,
    screenXToYear,
    applyYOffset,
    screenYToBaseY,
  };
};