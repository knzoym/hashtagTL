import { useState, useEffect, useRef } from 'react';

export const useTimelineNavigation = () => {
  const canvasRef = useRef<HTMLDivElement>(null);
  const [canvasOffset, setCanvasOffset] = useState({ x: 0, y: 0 });
  const [canvasSize, setCanvasSize] = useState({ width: 2000, height: 800 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [zoomLevel, setZoomLevel] = useState(1);

  // Initialize canvas position to show around year 2000
  useEffect(() => {
    if (canvasRef.current) {
      const rect = canvasRef.current.getBoundingClientRect();
      setCanvasSize({ width: rect.width * 2, height: rect.height });

      const currentYear = 2000;
      const extendedYearSpan = 10000; // -5000 to 5000
      const progress = (currentYear - (-5000)) / extendedYearSpan;
      const initialX = -(150 + progress * (rect.width * 10)) + rect.width / 2;
      setCanvasOffset({ x: initialX, y: 0 });
    }
  }, []);

  const handleMouseDown = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement;
    // Allow dragging if clicking on the main canvas container and not on no-pan elements
    if (e.currentTarget.contains(target) &&
        !target.closest('button, input, [role="button"], .no-pan')) {
      setIsDragging(true);
      setDragStart({ x: e.clientX - canvasOffset.x, y: e.clientY - canvasOffset.y });
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging) {
      const newX = e.clientX - dragStart.x;
      const newY = e.clientY - dragStart.y;

      // Horizontal movement restrictions
      const minX = -(canvasSize.width * 8);
      const maxX = canvasSize.width / 2;
      const constrainedX = Math.max(minX, Math.min(maxX, newX));

      setCanvasOffset({
        x: constrainedX,
        y: newY,
      });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();

    const zoomDelta = e.deltaY > 0 ? -0.05 : 0.05;
    const newZoom = Math.max(0.1, Math.min(5, zoomLevel + zoomDelta));

    const canvasContainer = e.currentTarget as HTMLElement;
    const rect = canvasContainer.getBoundingClientRect();

    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    const canvasX = (mouseX - canvasOffset.x) / zoomLevel;
    const canvasY = (mouseY - canvasOffset.y) / zoomLevel;

    const newOffsetX = mouseX - canvasX * newZoom;
    const newOffsetY = mouseY - canvasY * newZoom;

    // Apply horizontal movement restrictions
    const zoomFactor = Math.max(1, newZoom);
    const minX = -(canvasSize.width * 3 * zoomFactor);
    const maxX = canvasSize.width / 2;
    const constrainedX = Math.max(minX, Math.min(maxX, newOffsetX));

    setZoomLevel(newZoom);
    setCanvasOffset({ x: constrainedX, y: newOffsetY });
  };

  return {
    canvasRef,
    canvasOffset,
    canvasSize,
    isDragging,
    zoomLevel,
    setZoomLevel,
    handleMouseDown,
    handleMouseMove,
    handleMouseUp,
    handleWheel
  };
};