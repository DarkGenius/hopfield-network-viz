import React from 'react';
import type { Pattern } from '../types';
import PatternPreview from './PatternPreview';

interface PatternSelectorProps {
  patterns: Pattern[];
  selectedPatternIndex: number;
  onLoadPattern: (index: number) => void;
}

const PatternSelector: React.FC<PatternSelectorProps> = ({
  patterns,
  selectedPatternIndex,
  onLoadPattern
}) => {
  return (
    <div className="pattern-selector absolute top-full left-0 mt-1 bg-white border border-gray-300 rounded shadow-lg z-10 min-w-48">
      <div className="p-2 border-b bg-gray-50">
        <div className="text-xs font-semibold">Выберите паттерн:</div>
      </div>
      <div className="max-h-48 overflow-y-auto">
        {patterns.map((patternData, index) => {
          const pattern = patternData.pattern;
          const patternName = patternData.name || `Паттерн ${index + 1}`;
          const activeCount = pattern.filter(cell => cell === 1).length;
          
          return (
            <button
              key={index}
              onClick={() => onLoadPattern(index)}
              className={`w-full flex items-center gap-3 p-2 hover:bg-gray-100 border-b border-gray-100 last:border-b-0 ${
                selectedPatternIndex === index ? 'bg-blue-50 border-l-4 border-l-blue-500' : ''
              }`}
            >
              <PatternPreview pattern={pattern} />
              <div className="text-left">
                <div className="text-sm font-medium">{patternName}</div>
                <div className="text-xs text-gray-500">
                  {activeCount} активных нейронов
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default PatternSelector;