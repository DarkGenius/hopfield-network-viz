import React from 'react';
import type { Grid } from '../types';
import { GRID_SIZE } from '../constants/predefinedPatterns';

interface PatternPreviewProps {
  pattern: Grid;
  size?: number;
}

const PatternPreview: React.FC<PatternPreviewProps> = ({ pattern, size = 32 }) => {
  const cellSize = size / GRID_SIZE;
  
  return (
    <svg width={size} height={size} className="border border-gray-300">
      {pattern.map((cell, index) => {
        const row = Math.floor(index / GRID_SIZE);
        const col = index % GRID_SIZE;
        return (
          <rect
            key={index}
            x={col * cellSize}
            y={row * cellSize}
            width={cellSize}
            height={cellSize}
            fill={cell === 1 ? '#000000' : '#ffffff'}
            stroke="#e5e7eb"
            strokeWidth="0.1"
          />
        );
      })}
    </svg>
  );
};

export default PatternPreview;