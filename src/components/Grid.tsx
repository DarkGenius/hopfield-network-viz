import React from 'react';
import type { GridProps } from '../types';

const Grid: React.FC<GridProps> = ({
  grid,
  changedCells,
  errorCells,
  mode,
  isConverged,
  isRestoring,
  onMouseDown,
  onMouseEnter,
  onMouseUp
}) => {
  return (
    <div className="bg-gray-50 p-4 rounded-lg">
      <h2 className="text-lg font-semibold mb-4">Сетка нейронов (16×16)</h2>
      <div 
        className="inline-grid gap-1 w-fit mx-auto bg-gray-200 p-2 rounded"
        style={{ gridTemplateColumns: 'repeat(16, 1fr)' }}
        onMouseUp={onMouseUp}
        onMouseLeave={onMouseUp}
      >
        {grid.map((cell, index) => (
          <div
            key={index}
            className={`w-4 h-4 border border-gray-300 cursor-pointer transition-all duration-300 ${
              cell === 1 ? 'bg-black' : 'bg-white'
            } ${
              changedCells.has(index) ? 'ring-2 ring-yellow-400 ring-opacity-70' : ''
            } ${
              errorCells && errorCells.has(index) && mode === 'restoring' ? 'ring-2 ring-red-500 ring-opacity-80' : ''
            } ${mode === 'restoring' ? 'cursor-not-allowed' : 'hover:bg-gray-400'}`}
            onMouseDown={() => onMouseDown(index)}
            onMouseEnter={() => onMouseEnter(index)}
          />
        ))}
      </div>
      <div className="text-xs text-gray-600 mt-2 text-center">
        {mode === 'draw' && 'Черные клетки = +1, белые клетки = -1. Кликайте для переключения'}
        {mode === 'trained' && 'Сеть обучена. Добавьте шум или запустите восстановление'}
        {mode === 'restoring' && (
          <div className="space-y-1">
            {isRestoring && !isConverged && (
              <div className="flex items-center justify-center gap-2">
                <div className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse"></div>
                <span>Идет процесс восстановления...</span>
              </div>
            )}
            {isConverged && (
              <div className="text-green-600 font-semibold">
                ✓ Сеть сошлась! Восстановление завершено
              </div>
            )}
            {changedCells.size > 0 && (
              <div className="text-orange-600">
                Изменилось нейронов: {changedCells.size}
              </div>
            )}
            {errorCells && errorCells.size > 0 && (
              <div className="text-red-600">
                Красные обводки = ошибки относительно исходного паттерна
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Grid;