import React from 'react';
import type { StatusInfoProps } from '../types';
import PatternPreview from './PatternPreview';

const StatusInfo: React.FC<StatusInfoProps> = ({
  patterns,
  weights,
  loadedPattern,
  loadedPatternName,
  iteration,
  energy,
  errorRate,
  errorCells,
  mode,
  isConverged,
  changedCells,
  originalPattern
}) => {
  return (
    <div className="bg-gray-50 p-4 rounded-lg">
      <h3 className="text-sm font-semibold mb-2">Состояние сети</h3>
      <div className="text-sm space-y-1">
        <div>Сохранено паттернов: {patterns.length}</div>
        <div>Сеть обучена: {weights ? 'Да' : 'Нет'}</div>
        {loadedPattern && (
          <div className="text-indigo-600 space-y-2">
            <div>Загружен: {loadedPatternName}</div>
            <div className="flex items-center gap-2">
              <span className="text-xs">Эталон:</span>
              <PatternPreview pattern={loadedPattern} size={24} />
            </div>
          </div>
        )}
        <div>Итераций: {iteration}</div>
        <div>Энергия: {isNaN(energy) ? '0.00' : energy.toFixed(2)}</div>
        {(loadedPattern || originalPattern) && (
          <div className="text-blue-600">
            <div>Ошибка: {isNaN(errorRate) ? '0.0' : errorRate.toFixed(1)}% ({errorCells ? errorCells.size : 0} клеток)</div>
            <div className="text-xs text-gray-500">относительно эталона</div>
          </div>
        )}
        {mode === 'restoring' && (
          <div className={`font-semibold ${isConverged ? 'text-green-600' : 'text-orange-600'}`}>
            Статус: {isConverged ? 'Сошлась' : 'Восстанавливается'}
          </div>
        )}
        {changedCells.size > 0 && (
          <div className="text-yellow-600">
            Активных изменений: {changedCells.size}
          </div>
        )}
        {errorCells && errorCells.size > 0 && mode === 'restoring' && (
          <div className="text-red-600">
            Ошибочных клеток: {errorCells.size} (красная обводка)
          </div>
        )}
      </div>
    </div>
  );
};

export default StatusInfo;