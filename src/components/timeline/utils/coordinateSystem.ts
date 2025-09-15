// src/components/timeline/utils/coordinateSystem.ts
// 縦方向パン対応版座標システム

// 座標システムの状態
let zoomLevel = 1.0;
let panOffsetX = 0;
let panOffsetY = 0;

// 定数設定
const REFERENCE_YEAR = 2000;        // 基準年
const BASE_PIXELS_PER_YEAR = 2;     // ベースズームでの1年あたりのピクセル数
const MIN_YEAR = -5000;             // 表示可能な最小年
const MAX_YEAR = 5000;              // 表示可能な最大年

/**
 * 年からスクリーンX座標を計算
 */
export function yearToScreenX(year: number): number {
  const yearDiff = year - REFERENCE_YEAR;
  return yearDiff * BASE_PIXELS_PER_YEAR * zoomLevel + panOffsetX;
}

/**
 * スクリーンX座標から年を逆算
 */
export function screenXToYear(screenX: number): number {
  const adjustedX = screenX - panOffsetX;
  const yearDiff = adjustedX / (BASE_PIXELS_PER_YEAR * zoomLevel);
  return REFERENCE_YEAR + yearDiff;
}

/**
 * Y座標変換（縦方向パン対応）
 */
export function applyYOffset(baseY: number): number {
  return baseY + panOffsetY;
}

/**
 * スクリーンY座標から基本Y座標を逆算
 */
export function screenYToBaseY(screenY: number): number {
  return screenY - panOffsetY;
}

/**
 * ズームレベルを設定（焦点座標を維持）
 */
export function setZoom(newZoom: number, focusScreenX?: number): void {
  if (focusScreenX !== undefined) {
    // フォーカス座標での年を取得
    const focusYear = screenXToYear(focusScreenX);
    
    // ズーム更新
    zoomLevel = Math.max(0.1, Math.min(10, newZoom));
    
    // フォーカス座標が同じ年を指すようにパンオフセットを調整
    const newFocusX = yearToScreenX(focusYear);
    panOffsetX += focusScreenX - newFocusX;
  } else {
    zoomLevel = Math.max(0.1, Math.min(10, newZoom));
  }
}

/**
 * X軸パンオフセットを設定
 */
export function setPanX(offsetX: number): void {
  panOffsetX = Math.max(-50000, Math.min(50000, offsetX));
}

/**
 * Y軸パンオフセットを設定
 */
export function setPanY(offsetY: number): void {
  panOffsetY = Math.max(-10000, Math.min(10000, offsetY));
}

/**
 * 両軸のパンオフセットを設定
 */
export function setPan(offsetX: number, offsetY: number): void {
  setPanX(offsetX);
  setPanY(offsetY);
}

/**
 * X軸パンオフセットを相対的に変更
 */
export function adjustPanX(deltaX: number): void {
  setPanX(panOffsetX + deltaX);
}

/**
 * Y軸パンオフセットを相対的に変更
 */
export function adjustPanY(deltaY: number): void {
  setPanY(panOffsetY + deltaY);
}

/**
 * 両軸パンオフセットを相対的に変更
 */
export function adjustPan(deltaX: number, deltaY: number): void {
  adjustPanX(deltaX);
  adjustPanY(deltaY);
}

/**
 * 指定した年を画面中央に表示
 */
export function centerOnYear(year: number, screenCenterX: number): void {
  const targetX = yearToScreenX(year);
  adjustPanX(screenCenterX - targetX);
}

/**
 * 初期表示位置にリセット
 */
export function resetView(): void {
  zoomLevel = 1.0;
  panOffsetX = 0;
  panOffsetY = 0;
}

/**
 * 現在の設定値を取得
 */
export function getZoomLevel(): number {
  return zoomLevel;
}

export function getPanOffsetX(): number {
  return panOffsetX;
}

export function getPanOffsetY(): number {
  return panOffsetY;
}

export function getPanOffset(): { x: number; y: number } {
  return { x: panOffsetX, y: panOffsetY };
}

export function getPixelsPerYear(): number {
  return BASE_PIXELS_PER_YEAR * zoomLevel;
}

/**
 * 年軸ラベル用の年配列を生成
 */
export function generateYearLabels(screenWidth: number): Array<{ year: number; screenX: number }> {
  const pixelsPerYear = getPixelsPerYear();
  
  // より広い間隔で年ラベルを表示（重なりを防ぐ）
  let yearInterval: number;
  if (pixelsPerYear >= 20) {
    yearInterval = 5;        // 高ズーム：5年間隔
  } else if (pixelsPerYear >= 10) {
    yearInterval = 10;       // 中高ズーム：10年間隔
  } else if (pixelsPerYear >= 4) {
    yearInterval = 25;       // 中ズーム：25年間隔
  } else if (pixelsPerYear >= 1) {
    yearInterval = 50;       // 低ズーム：50年間隔
  } else if (pixelsPerYear >= 0.2) {
    yearInterval = 100;      // 超低ズーム：100年間隔
  } else {
    yearInterval = 500;      // 極低ズーム：500年間隔
  }
  
  // 画面に表示される年の範囲を計算
  const startYear = screenXToYear(0);
  const endYear = screenXToYear(screenWidth);
  
  // ラベル年を生成
  const labels: Array<{ year: number; screenX: number }> = [];
  const minDisplayYear = Math.max(MIN_YEAR, Math.floor(startYear / yearInterval) * yearInterval);
  const maxDisplayYear = Math.min(MAX_YEAR, Math.ceil(endYear / yearInterval) * yearInterval);
  
  for (let year = minDisplayYear; year <= maxDisplayYear; year += yearInterval) {
    const screenX = yearToScreenX(year);
    if (screenX >= -100 && screenX <= screenWidth + 100) { // 少し余裕を持たせる
      labels.push({ year, screenX });
    }
  }
  
  return labels;
}

/**
 * グリッド線用の年配列を生成
 */
export function generateGridLines(screenWidth: number): Array<{ year: number; screenX: number; isMainGrid: boolean }> {
  const pixelsPerYear = getPixelsPerYear();
  
  // より適切な間隔でグリッド線を表示
  let mainInterval: number, subInterval: number;
  
  if (pixelsPerYear >= 20) {
    mainInterval = 50;       // 50年間隔のメイングリッド
    subInterval = 10;        // 10年間隔のサブグリッド
  } else if (pixelsPerYear >= 8) {
    mainInterval = 100;      // 100年間隔のメイングリッド
    subInterval = 25;        // 25年間隔のサブグリッド
  } else if (pixelsPerYear >= 2) {
    mainInterval = 200;      // 200年間隔のメイングリッド
    subInterval = 50;        // 50年間隔のサブグリッド
  } else {
    mainInterval = 500;      // 500年間隔のメイングリッド
    subInterval = 100;       // 100年間隔のサブグリッド
  }
  
  const startYear = screenXToYear(0);
  const endYear = screenXToYear(screenWidth);
  
  const gridLines: Array<{ year: number; screenX: number; isMainGrid: boolean }> = [];
  
  // サブグリッド
  const minSubYear = Math.floor(startYear / subInterval) * subInterval;
  const maxSubYear = Math.ceil(endYear / subInterval) * subInterval;
  
  for (let year = minSubYear; year <= maxSubYear; year += subInterval) {
    const screenX = yearToScreenX(year);
    if (screenX >= -50 && screenX <= screenWidth + 50) {
      gridLines.push({
        year,
        screenX,
        isMainGrid: year % mainInterval === 0
      });
    }
  }
  
  return gridLines;
}

/**
 * デバッグ情報を取得
 */
export function getDebugInfo(): string {
  const pixelsPerYear = getPixelsPerYear();
  return [
    `Zoom: ${(zoomLevel * 100).toFixed(0)}%`,
    `Pan: X${panOffsetX.toFixed(0)}, Y${panOffsetY.toFixed(0)}`,
    `Scale: ${pixelsPerYear.toFixed(2)}px/year`
  ].join(' | ');
}

// まとめてexportするためのdefault export
const coordinateSystem = {
  yearToScreenX,
  screenXToYear,
  applyYOffset,
  screenYToBaseY,
  setZoom,
  setPan,
  setPanX,
  setPanY,
  adjustPan,
  adjustPanX,
  adjustPanY,
  centerOnYear,
  resetView,
  getZoomLevel,
  getPanOffsetX,
  getPanOffsetY,
  getPanOffset,
  getPixelsPerYear,
  generateYearLabels,
  generateGridLines,
  getDebugInfo
};

export default coordinateSystem;