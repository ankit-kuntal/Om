'use client';

import React, { useRef, useEffect, useState } from 'react';
import { Button } from '~/components/ui/button';
import { RotateCcw } from 'lucide-react';

interface CurvePoint {
  x: number;
  y: number;
}

interface CurvesAdjustmentProps {
  channel?: 'all' | 'red' | 'green' | 'blue';
  onChange?: (points: CurvePoint[]) => void;
  onApply?: () => void;
}

/**
 * Curves adjustment tool for advanced color grading
 * Allows fine control over tonal ranges
 */
export const CurvesAdjustment: React.FC<CurvesAdjustmentProps> = ({
  channel = 'all',
  onChange,
  onApply,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [points, setPoints] = useState<CurvePoint[]>([
    { x: 0, y: 0 },
    { x: 1, y: 1 },
  ]);
  const [selectedPointIndex, setSelectedPointIndex] = useState<number | null>(null);

  const canvasWidth = 200;
  const canvasHeight = 200;
  const padding = 20;

  // Draw the curve
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.fillStyle = 'rgb(30, 30, 30)';
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    // Draw grid
    ctx.strokeStyle = 'rgb(60, 60, 60)';
    ctx.lineWidth = 1;

    // Vertical grid lines
    for (let i = 0; i <= 4; i++) {
      const x = padding + (i * (canvasWidth - padding * 2)) / 4;
      ctx.beginPath();
      ctx.moveTo(x, padding);
      ctx.lineTo(x, canvasHeight - padding);
      ctx.stroke();
    }

    // Horizontal grid lines
    for (let i = 0; i <= 4; i++) {
      const y = padding + (i * (canvasHeight - padding * 2)) / 4;
      ctx.beginPath();
      ctx.moveTo(padding, y);
      ctx.lineTo(canvasWidth - padding, y);
      ctx.stroke();
    }

    // Draw curve
    ctx.strokeStyle =
      channel === 'all'
        ? 'rgb(200, 200, 200)'
        : channel === 'red'
          ? 'rgb(255, 100, 100)'
          : channel === 'green'
            ? 'rgb(100, 255, 100)'
            : 'rgb(100, 100, 255)';
    ctx.lineWidth = 2;
    ctx.beginPath();

    // Sort points by x coordinate
    const sortedPoints = [...points].sort((a, b) => a.x - b.x);

    sortedPoints.forEach((point, index) => {
      const screenX = padding + point.x * (canvasWidth - padding * 2);
      const screenY = canvasHeight - padding - point.y * (canvasHeight - padding * 2);

      if (index === 0) {
        ctx.moveTo(screenX, screenY);
      } else {
        ctx.lineTo(screenX, screenY);
      }
    });

    ctx.stroke();

    // Draw points
    sortedPoints.forEach((point, index) => {
      const screenX = padding + point.x * (canvasWidth - padding * 2);
      const screenY = canvasHeight - padding - point.y * (canvasHeight - padding * 2);

      const isSelected = selectedPointIndex === index;
      ctx.fillStyle = isSelected ? 'rgb(255, 200, 0)' : 'rgb(200, 200, 200)';
      ctx.beginPath();
      ctx.arc(screenX, screenY, isSelected ? 6 : 4, 0, Math.PI * 2);
      ctx.fill();
    });

    // Draw axis labels
    ctx.fillStyle = 'rgb(100, 100, 100)';
    ctx.font = '10px monospace';
    ctx.textAlign = 'right';
    ctx.fillText('Out', canvasWidth - 2, padding - 4);
    ctx.textAlign = 'left';
    ctx.fillText('In', padding + 2, canvasHeight - padding + 12);
  }, [points, selectedPointIndex, channel]);

  const handleCanvasMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left - padding) / (canvasWidth - padding * 2);
    const y =
      1 -
      (e.clientY - rect.top - padding) / (canvasHeight - padding * 2);

    // Check if clicking on existing point
    const sortedPoints = [...points].sort((a, b) => a.x - b.x);
    for (let i = 0; i < sortedPoints.length; i++) {
      const screenX = padding + sortedPoints[i].x * (canvasWidth - padding * 2);
      const screenY =
        canvasHeight -
        padding -
        sortedPoints[i].y * (canvasHeight - padding * 2);
      const distance = Math.sqrt(
        Math.pow(e.clientX - rect.left - screenX, 2) +
          Math.pow(e.clientY - rect.top - screenY, 2),
      );

      if (distance < 8) {
        setSelectedPointIndex(i);
        return;
      }
    }

    // Add new point
    if (x > 0 && x < 1 && y > 0 && y < 1) {
      const newPoints = [
        ...points,
        { x: Math.max(0, Math.min(1, x)), y: Math.max(0, Math.min(1, y)) },
      ].sort((a, b) => a.x - b.x);
      setPoints(newPoints);
      onChange?.(newPoints);
    }
  };

  const handleCanvasMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (selectedPointIndex === null) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left - padding) / (canvasWidth - padding * 2);
    const y =
      1 -
      (e.clientY - rect.top - padding) / (canvasHeight - padding * 2);

    const sortedPoints = [...points].sort((a, b) => a.x - b.x);
    const newPoints = [...sortedPoints];

    // Don't allow moving endpoint x-coordinates
    if (selectedPointIndex === 0 || selectedPointIndex === sortedPoints.length - 1) {
      newPoints[selectedPointIndex] = {
        x: sortedPoints[selectedPointIndex].x,
        y: Math.max(0, Math.min(1, y)),
      };
    } else {
      newPoints[selectedPointIndex] = {
        x: Math.max(0, Math.min(1, x)),
        y: Math.max(0, Math.min(1, y)),
      };
    }

    setPoints(newPoints);
    onChange?.(newPoints);
  };

  const handleCanvasMouseUp = () => {
    setSelectedPointIndex(null);
  };

  const handleReset = () => {
    const newPoints = [
      { x: 0, y: 0 },
      { x: 1, y: 1 },
    ];
    setPoints(newPoints);
    onChange?.(newPoints);
  };

  return (
    <div className="space-y-3">
      <div className="bg-background rounded border border-border p-2">
        <canvas
          ref={canvasRef}
          width={canvasWidth}
          height={canvasHeight}
          onMouseDown={handleCanvasMouseDown}
          onMouseMove={handleCanvasMouseMove}
          onMouseUp={handleCanvasMouseUp}
          onMouseLeave={handleCanvasMouseUp}
          className="w-full cursor-crosshair"
        />
      </div>

      <div className="grid grid-cols-2 gap-2">
        <Button
          onClick={onApply}
          className="h-8 text-xs"
          size="sm"
        >
          Apply Curve
        </Button>
        <Button
          onClick={handleReset}
          variant="outline"
          className="h-8 text-xs"
          size="sm"
        >
          <RotateCcw className="w-3 h-3 mr-1" />
          Reset
        </Button>
      </div>

      <p className="text-xs text-muted-foreground">
        Click to add points. Drag to adjust curve.
      </p>
    </div>
  );
};
