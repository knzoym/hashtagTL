import { Event } from '@/types';

/**
 * イベントの座標を計算する関数
 */
export const calculateEventPosition = (
  event: Event,
  timelineIndex: number,
  eventIndex: number,
  yearRange: { min: number; max: number },
  canvasWidth: number
): { x: number; y: number; tier: number } => {
  const timelineHeight = 120; // 各年表が120pxの高さ（3つのティアで40pxずつ）
  const baseY = timelineIndex * timelineHeight + 60; // 年表の中心

  // 年に基づいてX座標を計算
  const yearSpan = yearRange.max - yearRange.min;
  const yearProgress = (event.date_year - yearRange.min) / yearSpan;
  const x = 200 + yearProgress * (canvasWidth - 400); // マージンを残す

  // 同じ年内でのイベントインデックスに基づいてティア（1, 2, 3）を計算
  const tier = (eventIndex % 3) + 1;
  const tierOffset = (tier - 2) * 40; // ティア1,2,3で-40, 0, +40
  const y = baseY + tierOffset;

  return { x, y, tier };
};

/**
 * 年から画面X座標を取得
 */
export const getYearX = (
  year: number, 
  yearRange: { min: number; max: number }, 
  canvasWidth: number
): number => {
  const yearSpan = yearRange.max - yearRange.min;
  const progress = (year - yearRange.min) / yearSpan;
  return 150 + progress * (canvasWidth * 5); // 拡張されたキャンバス幅
};

/**
 * X座標から年を逆算
 */
export const getXYear = (
  x: number, 
  yearRange: { min: number; max: number }, 
  canvasWidth: number
): number => {
  const adjustedX = x - 150;
  const progress = adjustedX / (canvasWidth * 5);
  const yearSpan = yearRange.max - yearRange.min;
  return yearRange.min + progress * yearSpan;
};

/**
 * ズームレベルに応じたイベントカードのサイズを計算
 */
export const getCardDimensions = (zoomLevel: number) => {
  const baseWidth = 160;
  const baseHeight = 32;
  
  return {
    width: Math.max(baseWidth * zoomLevel, 80), // 最小80px
    height: Math.max(baseHeight * zoomLevel, 20), // 最小20px
    fontSize: Math.max(12 * zoomLevel, 8), // 最小8px
  };
};

/**
 * キャンバス境界内に座標を制限
 */
export const constrainPosition = (
  position: { x: number; y: number },
  canvasSize: { width: number; height: number },
  cardSize: { width: number; height: number }
): { x: number; y: number } => {
  return {
    x: Math.max(0, Math.min(position.x, canvasSize.width - cardSize.width)),
    y: Math.max(0, Math.min(position.y, canvasSize.height - cardSize.height))
  };
};